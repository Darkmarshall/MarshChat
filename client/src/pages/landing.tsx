import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function Landing() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardContent className="pt-6">
          <div className="text-center space-y-6">
            <div className="space-y-3">
              <div className="w-16 h-16 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center mx-auto">
                <i className="fas fa-graduation-cap text-white text-2xl"></i>
              </div>
              <h1 className="text-3xl font-bold text-neutral-900">ClassMate</h1>
              <p className="text-neutral-600">
                Connect with classmates, share ideas, and get help from our AI assistant Marsh Bot
              </p>
            </div>

            <div className="space-y-4">
              <Button 
                className="w-full" 
                onClick={() => window.location.href = '/api/login'}
                data-testid="button-login"
              >
                Get Started
              </Button>
              
              <div className="text-sm text-neutral-500">
                Sign in with your university account to continue
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 text-center text-sm text-neutral-600">
              <div>
                <i className="fas fa-lightbulb text-primary text-lg block mb-1"></i>
                Share Ideas
              </div>
              <div>
                <i className="fas fa-comments text-secondary text-lg block mb-1"></i>
                Chat Safely
              </div>
              <div>
                <i className="fas fa-robot text-accent text-lg block mb-1"></i>
                AI Assistant
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
