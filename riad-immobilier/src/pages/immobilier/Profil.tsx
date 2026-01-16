import { useState, useEffect } from "react";
import { Save, UserCircle, Loader2, Moon, Sun, Smartphone, Bell, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { Badge } from "@/components/ui/badge";
import { useTheme } from "next-themes";
import { motion } from "framer-motion";
import { authApi } from "@/services/AuthService";
import { personnelApi as usersApi } from "@/services/PersonnelService";
import type { User } from "@/services/PersonnelService";

export default function Profil() {
  const { userRole } = useAuth();
  const { theme, setTheme } = useTheme();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);

  const [formData, setFormData] = useState({
    nom_complet: "",
    email: "",
    contact: "",
    current_password: "",
    new_password: "",
    new_password_confirmation: ""
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const currentUser = await authApi.getCurrentUser();
        setUser(currentUser);
        setFormData(prev => ({
          ...prev,
          nom_complet: currentUser.nom_complet,
          email: currentUser.email,
          contact: currentUser.contact || "",
        }));
      } catch (error) {
        toast({
          title: "Erreur",
          description: "Impossible de charger le profil.",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSubmitting(true);

    try {
      const updateData: any = {
        nom_complet: formData.nom_complet,
        email: formData.email,
        contact: formData.contact,
      };

      if (formData.new_password) {
        updateData.password = formData.new_password;
        updateData.password_confirmation = formData.new_password_confirmation;
      }

      await usersApi.update(user.id, updateData);

      toast({
        title: "Profil mis à jour",
        description: "Vos informations ont été modifiées avec succès.",
        className: "bg-success text-white border-none"
      });

      // Clear password fields
      setFormData(prev => ({
        ...prev,
        current_password: "",
        new_password: "",
        new_password_confirmation: ""
      }));
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Échec de la mise à jour.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <div className="flex h-[50vh] items-center justify-center"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-10 selection:bg-primary/20 animate-in fade-in duration-500">
      <motion.div
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
      >
        <h1 className="text-4xl font-black tracking-tight text-foreground">Mon Espace</h1>
        <p className="text-muted-foreground mt-2 font-medium">
          Personnalisez votre interface et vos informations de sécurité.
        </p>
      </motion.div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-8">
          <Card className="rounded-3xl border-border/50 shadow-xl overflow-hidden bg-card/50 backdrop-blur-sm">
            <CardHeader className="pb-8 border-b border-border/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-5">
                  <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-primary to-accent p-0.5 shadow-lg shadow-primary/20">
                    <div className="w-full h-full rounded-[14px] bg-card flex items-center justify-center">
                      <UserCircle className="h-12 w-12 text-primary" />
                    </div>
                  </div>
                  <div>
                    <CardTitle className="text-2xl">Informations du profil</CardTitle>
                    <CardDescription className="font-medium">
                      Ces détails seront visibles lors de vos interactions professionnelles
                    </CardDescription>
                  </div>
                </div>
                <Badge
                  className={`rounded-full px-4 py-1.5 border-none font-black uppercase tracking-widest text-[10px] ${userRole === "admin"
                    ? "bg-primary text-white"
                    : "bg-accent/10 text-accent"
                    }`}
                >
                  {userRole === "admin" ? "Administrateur" : "Employé"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-8">
              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <Label htmlFor="nom_complet" className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Nom Complet</Label>
                    <Input
                      id="nom_complet"
                      name="nom_complet"
                      value={formData.nom_complet}
                      onChange={handleChange}
                      className="rounded-2xl h-12 bg-muted/30 border-border/50 focus-visible:ring-primary"
                      required
                    />
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="contact" className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Contact</Label>
                    <Input
                      id="contact"
                      name="contact"
                      value={formData.contact}
                      onChange={handleChange}
                      className="rounded-2xl h-12 bg-muted/30 border-border/50 focus-visible:ring-primary"
                      required
                    />
                  </div>
                  <div className="space-y-3 md:col-span-2">
                    <Label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Email professionnel</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="rounded-2xl h-12 bg-muted/30 border-border/50 focus-visible:ring-primary"
                      required
                    />
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor="new_password" className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Nouveau mot de passe (Optionnel)</Label>
                    <Input
                      id="new_password"
                      name="new_password"
                      type="password"
                      value={formData.new_password}
                      onChange={handleChange}
                      className="rounded-2xl h-12 bg-muted/30 border-border/50 focus-visible:ring-primary"
                      placeholder="Laisser vide pour ne pas changer"
                    />
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="new_password_confirmation" className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Confirmer mot de passe</Label>
                    <Input
                      id="new_password_confirmation"
                      name="new_password_confirmation"
                      type="password"
                      value={formData.new_password_confirmation}
                      onChange={handleChange}
                      className="rounded-2xl h-12 bg-muted/30 border-border/50 focus-visible:ring-primary"
                      placeholder="Confirmer le nouveau mot de passe"
                    />
                  </div>

                </div>
                <div className="flex justify-end pt-4">
                  <Button type="submit" className="gap-2 rounded-2xl h-12 px-8 bg-primary hover:bg-primary-hover shadow-lg shadow-primary/20 text-white font-bold transition-all active:scale-[0.98]" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        Sauvegarder les modifications
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
          <Card className="rounded-3xl border-border/50 shadow-xl bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Sun className="h-5 w-5 text-primary" />
                Apparence
              </CardTitle>
              <CardDescription>Personnalisez le thème visuel</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 rounded-2xl bg-muted/30 border border-border/50">
                <div className="space-y-0.5">
                  <p className="text-sm font-bold">Mode Sombre</p>
                  <p className="text-xs text-muted-foreground">Activer l'interface obscure</p>
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  className="rounded-xl w-12 h-12 border-primary/20 hover:bg-primary/5 hover:text-primary transition-all"
                  onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                >
                  {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                </Button>
              </div>

              <div className="p-4 rounded-2xl border border-dashed border-border flex items-center gap-4">
                <div className="p-3 rounded-xl bg-primary/5 text-primary">
                  <Smartphone className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold">Raccourci Bureau</p>
                  <p className="text-[10px] text-muted-foreground">Installer l'application PWA</p>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  className="ml-auto text-primary font-bold hover:bg-primary/5"
                  onClick={() => {
                    const event = new CustomEvent('pwa-prompt-request');
                    window.dispatchEvent(event);
                  }}
                >
                  Installer
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-3xl border-border/50 shadow-xl bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-success" />
                Sécurité
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button variant="outline" className="w-full justify-start rounded-2xl h-12 gap-3 border-border/50 hover:bg-primary/5 hover:text-primary">
                <Bell className="h-4 w-4" />
                Gérer les notifications
              </Button>
            </CardContent>
          </Card>

          {/* Branding Card - Only for Agency Admins */}
          {userRole === 'admin' && (
            <Card className="rounded-3xl border-border/50 shadow-xl bg-card/50 backdrop-blur-sm animate-in fade-in slide-in-from-bottom-8 duration-700">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <UserCircle className="h-5 w-5 text-indigo-500" />
                  Image de Marque
                </CardTitle>
                <CardDescription>Logo de votre agence</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-col items-center gap-4 p-4 rounded-2xl bg-muted/30 border border-dashed border-border/50">
                  <div className="w-24 h-24 bg-white dark:bg-zinc-900 rounded-2xl flex items-center justify-center overflow-hidden border border-border">
                    {user?.immobiliere?.logo ? (
                      <img src={user.immobiliere.logo} alt="Logo" className="w-full h-full object-cover" />
                    ) : (
                      <UserCircle className="h-10 w-10 text-muted-foreground" />
                    )}
                  </div>
                  <div className="w-full">
                    <Label htmlFor="logo-upload" className="cursor-pointer">
                      <div className="flex items-center justify-center w-full h-10 px-4 py-2 bg-primary text-primary-foreground text-sm font-bold rounded-xl hover:bg-primary/90 transition-all">
                        Importer un logo
                      </div>
                      <Input
                        id="logo-upload"
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={async (e) => {
                          if (e.target.files && e.target.files[0]) {
                            try {
                              // Call API
                              const { message, logo_url } = await import("@/services/AgencyService").then(m => m.agencyApi.updateLogo(e.target.files![0]));
                              toast({ title: "Succès", description: message, className: "bg-emerald-500 text-white border-none" });
                              // Force reload to update context/sidebar
                              window.location.reload();
                            } catch (err) {
                              toast({ title: "Erreur", description: "Échec de l'upload.", variant: "destructive" });
                            }
                          }
                        }}
                      />
                    </Label>
                    <p className="text-[10px] text-center text-muted-foreground mt-2">Format: PNG, JPG (Max 2MB)</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
