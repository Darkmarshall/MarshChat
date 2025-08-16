import {
  users,
  posts,
  postLikes,
  comments,
  friendships,
  conversations,
  conversationParticipants,
  messages,
  notifications,
  type User,
  type UpsertUser,
  type InsertPost,
  type Post,
  type InsertComment,
  type Comment,
  type InsertFriendship,
  type Friendship,
  type InsertMessage,
  type Message,
  type InsertNotification,
  type Notification,
  type Conversation,
  type ConversationParticipant,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, desc, asc, sql, like, ne } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  getUserByUsername(username: string): Promise<User | undefined>;
  searchUsers(query: string, currentUserId: string): Promise<User[]>;
  
  // Post operations
  createPost(post: InsertPost): Promise<Post>;
  getPosts(userId?: string, visibility?: string[]): Promise<(Post & { author: User; isLiked: boolean; likesCount: number; commentsCount: number })[]>;
  getPostById(id: string, currentUserId?: string): Promise<(Post & { author: User; isLiked: boolean; likesCount: number; commentsCount: number }) | undefined>;
  likePost(postId: string, userId: string): Promise<void>;
  unlikePost(postId: string, userId: string): Promise<void>;
  
  // Comment operations
  createComment(comment: InsertComment): Promise<Comment>;
  getCommentsByPostId(postId: string): Promise<(Comment & { author: User })[]>;
  
  // Friendship operations
  sendFriendRequest(requesterId: string, addresseeId: string): Promise<Friendship>;
  getFriendRequests(userId: string): Promise<(Friendship & { requester: User; addressee: User })[]>;
  updateFriendshipStatus(id: string, status: string): Promise<void>;
  getFriends(userId: string): Promise<User[]>;
  areFriends(userId1: string, userId2: string): Promise<boolean>;
  getFriendshipStatus(userId1: string, userId2: string): Promise<string | null>;
  
  // Conversation operations
  getOrCreateConversation(participantIds: string[]): Promise<Conversation>;
  getUserConversations(userId: string): Promise<(Conversation & { participants: (ConversationParticipant & { user: User })[]; lastMessage?: Message })[]>;
  
  // Message operations
  createMessage(message: InsertMessage): Promise<Message>;
  getConversationMessages(conversationId: string, limit?: number): Promise<(Message & { sender?: User })[]>;
  
  // Notification operations
  createNotification(notification: InsertNotification): Promise<Notification>;
  getUserNotifications(userId: string): Promise<(Notification & { fromUser?: User })[]>;
  markNotificationAsRead(id: string): Promise<void>;
  markAllNotificationsAsRead(userId: string): Promise<void>;
  getUnreadNotificationCounts(userId: string): Promise<{ messages: number; notifications: number }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async searchUsers(query: string, currentUserId: string): Promise<User[]> {
    return db
      .select()
      .from(users)
      .where(
        and(
          or(
            like(users.username, `%${query}%`),
            like(users.firstName, `%${query}%`),
            like(users.lastName, `%${query}%`)
          ),
          ne(users.id, currentUserId)
        )
      )
      .limit(20);
  }

  // Post operations
  async createPost(post: InsertPost): Promise<Post> {
    const [newPost] = await db.insert(posts).values(post).returning();
    return newPost;
  }

  async getPosts(userId?: string, visibility: string[] = ['public']): Promise<(Post & { author: User; isLiked: boolean; likesCount: number; commentsCount: number })[]> {
    const query = db
      .select({
        id: posts.id,
        authorId: posts.authorId,
        content: posts.content,
        mediaUrls: posts.mediaUrls,
        mediaTypes: posts.mediaTypes,
        visibility: posts.visibility,
        likesCount: posts.likesCount,
        commentsCount: posts.commentsCount,
        createdAt: posts.createdAt,
        updatedAt: posts.updatedAt,
        author: users,
        isLiked: sql<boolean>`CASE WHEN ${postLikes.userId} IS NOT NULL THEN true ELSE false END`,
        likesCountNum: sql<number>`CAST(COALESCE(${posts.likesCount}, '0') AS INTEGER)`,
        commentsCountNum: sql<number>`CAST(COALESCE(${posts.commentsCount}, '0') AS INTEGER)`,
      })
      .from(posts)
      .innerJoin(users, eq(posts.authorId, users.id))
      .leftJoin(
        postLikes,
        and(
          eq(postLikes.postId, posts.id),
          userId ? eq(postLikes.userId, userId) : sql`false`
        )
      )
      .where(sql`${posts.visibility} = ANY(${visibility})`)
      .orderBy(desc(posts.createdAt));

    const result = await query;
    return result.map(row => ({
      id: row.id,
      authorId: row.authorId,
      content: row.content,
      mediaUrls: row.mediaUrls,
      mediaTypes: row.mediaTypes,
      visibility: row.visibility,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      author: row.author,
      isLiked: row.isLiked,
      likesCount: row.likesCountNum,
      commentsCount: row.commentsCountNum,
    }));
  }

  async getPostById(id: string, currentUserId?: string): Promise<(Post & { author: User; isLiked: boolean; likesCount: number; commentsCount: number }) | undefined> {
    const [result] = await db
      .select({
        id: posts.id,
        authorId: posts.authorId,
        content: posts.content,
        mediaUrls: posts.mediaUrls,
        mediaTypes: posts.mediaTypes,
        visibility: posts.visibility,
        likesCount: posts.likesCount,
        commentsCount: posts.commentsCount,
        createdAt: posts.createdAt,
        updatedAt: posts.updatedAt,
        author: users,
        isLiked: sql<boolean>`CASE WHEN ${postLikes.userId} IS NOT NULL THEN true ELSE false END`,
        likesCountNum: sql<number>`CAST(COALESCE(${posts.likesCount}, '0') AS INTEGER)`,
        commentsCountNum: sql<number>`CAST(COALESCE(${posts.commentsCount}, '0') AS INTEGER)`,
      })
      .from(posts)
      .innerJoin(users, eq(posts.authorId, users.id))
      .leftJoin(
        postLikes,
        and(
          eq(postLikes.postId, posts.id),
          currentUserId ? eq(postLikes.userId, currentUserId) : sql`false`
        )
      )
      .where(eq(posts.id, id));

    if (!result) return undefined;

    return {
      id: result.id,
      authorId: result.authorId,
      content: result.content,
      mediaUrls: result.mediaUrls,
      mediaTypes: result.mediaTypes,
      visibility: result.visibility,
      createdAt: result.createdAt,
      updatedAt: result.updatedAt,
      author: result.author,
      isLiked: result.isLiked,
      likesCount: result.likesCountNum,
      commentsCount: result.commentsCountNum,
    };
  }

  async likePost(postId: string, userId: string): Promise<void> {
    await db.insert(postLikes).values({ postId, userId }).onConflictDoNothing();
    
    // Update likes count
    await db
      .update(posts)
      .set({
        likesCount: sql`CAST(COALESCE(${posts.likesCount}, '0') AS INTEGER) + 1`,
      })
      .where(eq(posts.id, postId));
  }

  async unlikePost(postId: string, userId: string): Promise<void> {
    await db
      .delete(postLikes)
      .where(and(eq(postLikes.postId, postId), eq(postLikes.userId, userId)));
    
    // Update likes count
    await db
      .update(posts)
      .set({
        likesCount: sql`GREATEST(CAST(COALESCE(${posts.likesCount}, '0') AS INTEGER) - 1, 0)`,
      })
      .where(eq(posts.id, postId));
  }

  // Comment operations
  async createComment(comment: InsertComment): Promise<Comment> {
    const [newComment] = await db.insert(comments).values(comment).returning();
    
    // Update comments count
    await db
      .update(posts)
      .set({
        commentsCount: sql`CAST(COALESCE(${posts.commentsCount}, '0') AS INTEGER) + 1`,
      })
      .where(eq(posts.id, comment.postId));
    
    return newComment;
  }

  async getCommentsByPostId(postId: string): Promise<(Comment & { author: User })[]> {
    return db
      .select({
        id: comments.id,
        postId: comments.postId,
        authorId: comments.authorId,
        content: comments.content,
        createdAt: comments.createdAt,
        updatedAt: comments.updatedAt,
        author: users,
      })
      .from(comments)
      .innerJoin(users, eq(comments.authorId, users.id))
      .where(eq(comments.postId, postId))
      .orderBy(asc(comments.createdAt));
  }

  // Friendship operations
  async sendFriendRequest(requesterId: string, addresseeId: string): Promise<Friendship> {
    const [friendship] = await db
      .insert(friendships)
      .values({ requesterId, addresseeId, status: 'pending' })
      .returning();
    return friendship;
  }

  async getFriendRequests(userId: string): Promise<(Friendship & { requester: User; addressee: User })[]> {
    return db
      .select({
        id: friendships.id,
        requesterId: friendships.requesterId,
        addresseeId: friendships.addresseeId,
        status: friendships.status,
        createdAt: friendships.createdAt,
        updatedAt: friendships.updatedAt,
        requester: {
          id: sql<string>`requester.id`,
          email: sql<string>`requester.email`,
          firstName: sql<string>`requester.first_name`,
          lastName: sql<string>`requester.last_name`,
          profileImageUrl: sql<string>`requester.profile_image_url`,
          username: sql<string>`requester.username`,
          bio: sql<string>`requester.bio`,
          showRealNameToMutuals: sql<boolean>`requester.show_real_name_to_mutuals`,
          allowExternalInvitations: sql<boolean>`requester.allow_external_invitations`,
          createdAt: sql<Date>`requester.created_at`,
          updatedAt: sql<Date>`requester.updated_at`,
        },
        addressee: {
          id: sql<string>`addressee.id`,
          email: sql<string>`addressee.email`,
          firstName: sql<string>`addressee.first_name`,
          lastName: sql<string>`addressee.last_name`,
          profileImageUrl: sql<string>`addressee.profile_image_url`,
          username: sql<string>`addressee.username`,
          bio: sql<string>`addressee.bio`,
          showRealNameToMutuals: sql<boolean>`addressee.show_real_name_to_mutuals`,
          allowExternalInvitations: sql<boolean>`addressee.allow_external_invitations`,
          createdAt: sql<Date>`addressee.created_at`,
          updatedAt: sql<Date>`addressee.updated_at`,
        },
      })
      .from(friendships)
      .innerJoin(sql`users requester`, eq(friendships.requesterId, sql`requester.id`))
      .innerJoin(sql`users addressee`, eq(friendships.addresseeId, sql`addressee.id`))
      .where(and(eq(friendships.addresseeId, userId), eq(friendships.status, 'pending')))
      .orderBy(desc(friendships.createdAt));
  }

  async updateFriendshipStatus(id: string, status: string): Promise<void> {
    await db
      .update(friendships)
      .set({ status: status as any, updatedAt: new Date() })
      .where(eq(friendships.id, id));
  }

  async getFriends(userId: string): Promise<User[]> {
    const friendshipsAsRequester = db
      .select({ friendId: friendships.addresseeId })
      .from(friendships)
      .where(and(eq(friendships.requesterId, userId), eq(friendships.status, 'accepted')));

    const friendshipsAsAddressee = db
      .select({ friendId: friendships.requesterId })
      .from(friendships)
      .where(and(eq(friendships.addresseeId, userId), eq(friendships.status, 'accepted')));

    const friendIds = await db
      .select({ friendId: sql`friend_ids.friend_id` })
      .from(sql`(${friendshipsAsRequester.getSQL()} UNION ${friendshipsAsAddressee.getSQL()}) AS friend_ids`);

    if (friendIds.length === 0) return [];

    return db
      .select()
      .from(users)
      .where(sql`${users.id} = ANY(${friendIds.map(f => f.friendId)})`);
  }

  async areFriends(userId1: string, userId2: string): Promise<boolean> {
    const [friendship] = await db
      .select()
      .from(friendships)
      .where(
        and(
          or(
            and(eq(friendships.requesterId, userId1), eq(friendships.addresseeId, userId2)),
            and(eq(friendships.requesterId, userId2), eq(friendships.addresseeId, userId1))
          ),
          eq(friendships.status, 'accepted')
        )
      );
    return !!friendship;
  }

  async getFriendshipStatus(userId1: string, userId2: string): Promise<string | null> {
    const [friendship] = await db
      .select()
      .from(friendships)
      .where(
        or(
          and(eq(friendships.requesterId, userId1), eq(friendships.addresseeId, userId2)),
          and(eq(friendships.requesterId, userId2), eq(friendships.addresseeId, userId1))
        )
      );
    return friendship?.status || null;
  }

  // Conversation operations
  async getOrCreateConversation(participantIds: string[]): Promise<Conversation> {
    // For 1-on-1 conversations, check if it already exists
    if (participantIds.length === 2) {
      const existingConversations = await db
        .select({ conversation: conversations })
        .from(conversations)
        .innerJoin(conversationParticipants, eq(conversations.id, conversationParticipants.conversationId))
        .where(
          and(
            eq(conversations.isGroup, false),
            sql`${conversationParticipants.userId} = ANY(${participantIds})`
          )
        )
        .groupBy(conversations.id)
        .having(sql`COUNT(*) = ${participantIds.length}`);

      if (existingConversations.length > 0) {
        return existingConversations[0].conversation;
      }
    }

    // Create new conversation
    const [conversation] = await db
      .insert(conversations)
      .values({ isGroup: participantIds.length > 2 })
      .returning();

    // Add participants
    await db.insert(conversationParticipants).values(
      participantIds.map(userId => ({
        conversationId: conversation.id,
        userId,
      }))
    );

    return conversation;
  }

  async getUserConversations(userId: string): Promise<(Conversation & { participants: (ConversationParticipant & { user: User })[]; lastMessage?: Message })[]> {
    const userConversations = await db
      .select({
        conversation: conversations,
        participant: conversationParticipants,
        user: users,
      })
      .from(conversationParticipants)
      .innerJoin(conversations, eq(conversationParticipants.conversationId, conversations.id))
      .innerJoin(users, eq(conversationParticipants.userId, users.id))
      .where(
        sql`${conversationParticipants.conversationId} IN (
          SELECT ${conversationParticipants.conversationId}
          FROM ${conversationParticipants}
          WHERE ${conversationParticipants.userId} = ${userId}
        )`
      )
      .orderBy(desc(conversations.updatedAt));

    // Group by conversation
    const conversationsMap = new Map<string, Conversation & { participants: (ConversationParticipant & { user: User })[] }>();

    for (const row of userConversations) {
      if (!conversationsMap.has(row.conversation.id)) {
        conversationsMap.set(row.conversation.id, {
          ...row.conversation,
          participants: [],
        });
      }
      conversationsMap.get(row.conversation.id)!.participants.push({
        ...row.participant,
        user: row.user,
      });
    }

    // Get last messages
    const conversationsWithMessages = await Promise.all(
      Array.from(conversationsMap.values()).map(async (conv) => {
        const [lastMessage] = await db
          .select()
          .from(messages)
          .where(eq(messages.conversationId, conv.id))
          .orderBy(desc(messages.createdAt))
          .limit(1);

        return { ...conv, lastMessage };
      })
    );

    return conversationsWithMessages;
  }

  // Message operations
  async createMessage(message: InsertMessage): Promise<Message> {
    const [newMessage] = await db.insert(messages).values(message).returning();
    
    // Update conversation's updatedAt
    await db
      .update(conversations)
      .set({ updatedAt: new Date() })
      .where(eq(conversations.id, message.conversationId));
    
    return newMessage;
  }

  async getConversationMessages(conversationId: string, limit: number = 50): Promise<(Message & { sender?: User })[]> {
    return db
      .select({
        id: messages.id,
        conversationId: messages.conversationId,
        senderId: messages.senderId,
        content: messages.content,
        isFromBot: messages.isFromBot,
        mediaUrls: messages.mediaUrls,
        mediaTypes: messages.mediaTypes,
        createdAt: messages.createdAt,
        sender: users,
      })
      .from(messages)
      .leftJoin(users, eq(messages.senderId, users.id))
      .where(eq(messages.conversationId, conversationId))
      .orderBy(desc(messages.createdAt))
      .limit(limit);
  }

  // Notification operations
  async createNotification(notification: InsertNotification): Promise<Notification> {
    const [newNotification] = await db.insert(notifications).values(notification).returning();
    return newNotification;
  }

  async getUserNotifications(userId: string): Promise<(Notification & { fromUser?: User })[]> {
    return db
      .select({
        id: notifications.id,
        userId: notifications.userId,
        type: notifications.type,
        title: notifications.title,
        content: notifications.content,
        relatedId: notifications.relatedId,
        fromUserId: notifications.fromUserId,
        isRead: notifications.isRead,
        createdAt: notifications.createdAt,
        fromUser: users,
      })
      .from(notifications)
      .leftJoin(users, eq(notifications.fromUserId, users.id))
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt));
  }

  async markNotificationAsRead(id: string): Promise<void> {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, id));
  }

  async markAllNotificationsAsRead(userId: string): Promise<void> {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.userId, userId));
  }

  async getUnreadNotificationCounts(userId: string): Promise<{ messages: number; notifications: number }> {
    // Count unread notifications
    const [notificationCount] = await db
      .select({ count: sql<number>`COUNT(*)` })
      .from(notifications)
      .where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)));

    // Count unread messages (simplified - would need more complex logic for real implementation)
    const [messageCount] = await db
      .select({ count: sql<number>`COUNT(*)` })
      .from(messages)
      .innerJoin(conversationParticipants, eq(messages.conversationId, conversationParticipants.conversationId))
      .where(
        and(
          eq(conversationParticipants.userId, userId),
          ne(messages.senderId, userId)
        )
      );

    return {
      notifications: notificationCount.count || 0,
      messages: Math.min(messageCount.count || 0, 99), // Cap at 99 for display
    };
  }
}

export const storage = new DatabaseStorage();
