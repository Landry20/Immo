import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ForgotPasswordDialog } from "@/components/modals/ForgotPasswordDialog";
import {
  Building2, Shield, Users, Loader2, Moon, Sun, Smartphone
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAuth, UserRole } from "@/contexts/AuthContext";
import { useTheme } from "next-themes";
import { motion } from "framer-motion";
import { PWAInstallPrompt } from "@/components/PWAInstallPrompt";
import heroProperty from "@/assets/hero-property.jpg";

export default function Login() {
  const { login } = useAuth();
  const { toast } = useToast();
  const { theme, setTheme } = useTheme();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedRole, setSelectedRole] = useState<UserRole>("employee");
  const [isLoading, setIsLoading] = useState(false);
  const [showResetDialog, setShowResetDialog] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      toast({
        title: "Erreur",
        description: "Veuillez remplir tous les champs",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      await login(email, password, selectedRole);
      toast({
        title: "Connexion réussie",
        description: `Bienvenue sur Riad Immobilier en tant que ${selectedRole === "admin" ? "Administrateur" : "Employé"}`,
      });
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || "Erreur de connexion";
      toast({
        title: "Erreur de connexion",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const roles = [
    {
      value: "admin" as UserRole,
      label: "Administrateur",
      description: "Contrôle total du système",
      icon: Shield,
    },
    {
      value: "employee" as UserRole,
      label: "Employé",
      description: "Gestion opérationnelle",
      icon: Users,
    },
  ];

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background selection:bg-primary/20">
      <PWAInstallPrompt />

      {/* Left side - Login form */}
      <div className="flex items-center justify-center p-8 bg-background relative overflow-hidden">
        {/* Abstract background elements */}
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-accent/5 blur-[120px] rounded-full" />

        <div className="w-full max-w-md space-y-8 relative z-10">
          <div className="flex justify-between items-center mb-12">
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className="flex items-center gap-3"
            >
              <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-accent shadow-lg shadow-primary/20">
                <Building2 className="h-6 w-6 text-white" />
              </div>
              <span className="text-2xl font-black tracking-tight text-foreground">
                Riad <span className="text-primary">Immo</span>
              </span>
            </motion.div>

            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="rounded-xl hover:bg-primary/10 transition-colors"
              >
                <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              </Button>
            </div>
          </div>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="space-y-2 text-center lg:text-left"
          >
            <h1 className="text-4xl font-bold tracking-tight text-foreground">
              Ravi de vous revoir
            </h1>
            <p className="text-muted-foreground">
              La plateforme immobilière nouvelle génération
            </p>
          </motion.div>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="border-border/50 shadow-2xl shadow-primary/5 bg-card/50 backdrop-blur-sm rounded-3xl overflow-hidden">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl">Connexion</CardTitle>
                <CardDescription>
                  Choisissez votre rôle pour accéder à l'interface
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleLogin} className="space-y-6">
                  <div className="grid grid-cols-2 gap-3">
                    {roles.map((role) => (
                      <button
                        key={role.value}
                        type="button"
                        onClick={() => setSelectedRole(role.value)}
                        className={`flex flex-col gap-2 p-4 rounded-2xl border transition-all text-left group ${selectedRole === role.value
                          ? "border-primary bg-primary/5 ring-4 ring-primary/5"
                          : "border-border hover:border-primary/50 hover:bg-muted/50"
                          }`}
                      >
                        <div
                          className={`p-2 w-fit rounded-xl transition-colors ${selectedRole === role.value
                            ? "bg-primary text-white"
                            : "bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary"
                            }`}
                        >
                          <role.icon className="h-5 w-5" />
                        </div>
                        <div className="space-y-0.5">
                          <div className={`font-bold text-sm ${selectedRole === role.value ? "text-primary" : "text-foreground"}`}>
                            {role.label}
                          </div>
                          <div className="text-[10px] text-muted-foreground truncate">
                            {role.description}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="nom@entreprise.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="rounded-2xl bg-muted/30 border-border/50 h-12 focus-visible:ring-primary focus-visible:border-primary transition-all"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center ml-1">
                        <Label htmlFor="password" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Mot de passe</Label>
                        <button
                          type="button"
                          onClick={() => setShowResetDialog(true)}
                          className="text-xs text-primary hover:underline font-medium"
                        >
                          Oublié ?
                        </button>
                      </div>
                      <Input
                        id="password"
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="rounded-2xl bg-muted/30 border-border/50 h-12 focus-visible:ring-primary focus-visible:border-primary transition-all"
                        required
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-12 rounded-2xl bg-primary hover:bg-primary-hover text-white font-bold shadow-lg shadow-primary/20 transition-all active:scale-[0.98]"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      "Se connecter maintenant"
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>

          <ForgotPasswordDialog open={showResetDialog} onOpenChange={setShowResetDialog} />

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="flex flex-col items-center gap-4 text-sm"
          >
            <p className="text-muted-foreground">
              Utilisez l'application sur votre bureau
            </p>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                className="rounded-xl px-4 gap-2 border-primary/20 hover:bg-primary/5 hover:text-primary transition-colors"
                onClick={() => {
                  const event = new CustomEvent('pwa-prompt-request');
                  window.dispatchEvent(event);
                }}
              >
                <Smartphone className="h-4 w-4" />
                Installer Riad Immo
              </Button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Right side - Hero background */}
      <div className="hidden lg:block relative overflow-hidden bg-[#0a0a0b]">
        <div className="absolute inset-0">
          <img
            src={heroProperty}
            alt="Modern luxury property"
            className="w-full h-full object-cover opacity-50 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-primary/80 via-black/40 to-accent/80 mix-blend-multiply" />
          <div className="absolute inset-0 bg-black/20" />
        </div>

        <div className="relative h-full flex items-center justify-center p-16">
          <div className="max-w-xl space-y-8">
            <motion.div
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white text-xs font-bold uppercase tracking-widest">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                Technologie de pointe
              </div>
              <h2 className="text-6xl font-black text-white leading-tight">
                Donnez de la <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">dimension</span> à vos biens.
              </h2>
              <p className="text-xl text-white/80 leading-relaxed font-medium">
                Gérez chaque détail de votre patrimoine avec une clarté absolue et une élégance sans compromis.
              </p>
            </motion.div>

            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="grid grid-cols-3 gap-8 pt-8 border-t border-white/10"
            >
              <div>
                <div className="text-3xl font-bold text-white">100%</div>
                <div className="text-xs text-white/60 uppercase tracking-widest font-bold">Sécurisé</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-white">24/7</div>
                <div className="text-xs text-white/60 uppercase tracking-widest font-bold">Accès Live</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-white">4K</div>
                <div className="text-xs text-white/60 uppercase tracking-widest font-bold">Résolution</div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
