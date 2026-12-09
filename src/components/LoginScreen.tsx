import { useState } from "react";
import logo from "@/assets/horien-logo.svg";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { checkCredentials, unlock } from "@/lib/access-gate";

export function LoginScreen({ onSuccess }: { onSuccess: () => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  return (
    <div className="flex min-h-screen items-center justify-center bg-sidebar px-4">
      <Card className="w-full max-w-sm">
        <CardContent className="space-y-6 p-8">
          <div className="space-y-3 text-center">
            <img src={logo} alt="Horien" className="mx-auto h-9" />
            <p className="text-xs font-bold tracking-[0.2em] text-primary">HORIEN OFFER TRACKER</p>
          </div>
          <form className="space-y-4" onSubmit={(e) => {
            e.preventDefault();
            if (!checkCredentials(username, password)) { setError(true); return; }
            unlock(); onSuccess();
          }}>
            <div className="space-y-1.5"><Label htmlFor="login-user">Username</Label><Input id="login-user" autoComplete="username" value={username} onChange={(e) => { setUsername(e.target.value); setError(false); }} /></div>
            <div className="space-y-1.5"><Label htmlFor="login-pass">Password</Label><Input id="login-pass" type="password" autoComplete="current-password" value={password} onChange={(e) => { setPassword(e.target.value); setError(false); }} /></div>
            {error && <p role="alert" className="text-sm text-destructive">Credenziali non valide</p>}
            <Button type="submit" className="w-full">Accedi</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
