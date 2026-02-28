import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { Card } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Button } from '../components/ui/button';
import { Lock, User, Activity } from 'lucide-react';

export function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    setTimeout(() => {
      if (username === 'supptic' && password === 'cf') {
        localStorage.setItem('isAuthenticated', 'true');
        navigate('/dashboard');
      } else {
        setError('Identifiant ou mot de passe incorrect');
      }
      setIsLoading(false);
    }, 500);
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ background: 'linear-gradient(135deg, #2b4c8f 0%, #905BF0 50%, #A95BEC 100%)' }}
    >
      <Card className="w-full max-w-md p-8 shadow-2xl">
        <div className="flex flex-col items-center space-y-6">
          {/* Logo placeholder */}
          <div className="w-20 h-20 rounded-2xl bg-supptic-blue/10 flex items-center justify-center">
            <Activity className="w-12 h-12 text-supptic-blue" />
          </div>

          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold text-supptic-blue">Supervision Réseau</h1>
            <p className="text-muted-foreground">Tableau de bord de surveillance en temps réel</p>
          </div>

          <form onSubmit={handleSubmit} className="w-full space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username" className="flex items-center gap-2">
                <User className="w-4 h-4" />
                Identifiant
              </Label>
              <Input
                id="username"
                type="text"
                placeholder="supptic"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoComplete="username"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="flex items-center gap-2">
                <Lock className="w-4 h-4" />
                Mot de passe
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </div>

            {error && (
              <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg">
                {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-supptic-blue hover:bg-supptic-blue/90 text-white"
            >
              {isLoading ? 'Connexion en cours…' : 'Se connecter'}
            </Button>
          </form>

          <div className="text-center text-sm text-muted-foreground pt-4 border-t w-full">
            <p>© 2026 SUPPTIC — École d'Excellence en Réseautique</p>
            <p className="text-xs mt-1 opacity-60">Identifiants : supptic / cf</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
