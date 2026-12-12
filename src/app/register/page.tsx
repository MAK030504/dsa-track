import { RegisterForm } from "@/components/register-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Join the league</h1>
        <p className="text-muted-foreground">
          Register once with your email, WhatsApp number, and public
          NeetCode-synced GitHub repository. Organizers approve new entries before
          they appear on the leaderboard and add you to the league group chat.
        </p>
      </div>
      <Card className="border-border/80 shadow-md">
        <CardHeader>
          <CardTitle>Participant registration</CardTitle>
          <CardDescription>
            Your repository must stay public. We never ask for your GitHub password
            or personal access token.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RegisterForm />
        </CardContent>
      </Card>
    </div>
  );
}