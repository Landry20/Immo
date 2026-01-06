import { useState } from "react";
import { Search, Home, MapPin, Info, Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import apartment1 from "@/assets/apartment-1.jpg";
import office1 from "@/assets/office-1.jpg";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";

const properties = [
  {
    id: 1,
    titre: "Appartement Moderne Paris 15e",
    adresse: "123 Rue de Vaugirard",
    ville: "Paris",
    commune: "Paris 15e",
    categorie: "location",
    type: "Appartement",
    prix: 1200,
    superficie: 65,
    statut: "libre",
    image: apartment1,
  },
  {
    id: 2,
    titre: "Bureau Spacieux Lyon",
    adresse: "45 Avenue de Saxe",
    ville: "Lyon",
    commune: "Lyon 3e",
    categorie: "location",
    type: "Bureau",
    prix: 2800,
    superficie: 120,
    statut: "libre",
    image: office1,
  },
  {
    id: 3,
    titre: "Terrain à Vendre Bordeaux",
    adresse: "Route de Toulouse",
    ville: "Bordeaux",
    commune: "Bordeaux Centre",
    categorie: "vente",
    type: "Terrain",
    prix: 85000,
    superficie: 500,
    statut: "libre",
    image: apartment1,
  },
];

export default function Visiteurs() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedVille, setSelectedVille] = useState<string>("all");
  const [selectedCommune, setSelectedCommune] = useState<string>("all");
  const [activeTab, setActiveTab] = useState<string>("all");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [isSignup, setIsSignup] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<typeof properties[0] | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [contactFormData, setContactFormData] = useState({ nom: "", email: "", telephone: "", message: "" });
  const [isSubmittingContact, setIsSubmittingContact] = useState(false);
  const [isSubmittingService, setIsSubmittingService] = useState(false);

  const villes = Array.from(new Set(properties.map(p => p.ville)));
  const communes = selectedVille === "all" 
    ? [] 
    : Array.from(new Set(properties.filter(p => p.ville === selectedVille).map(p => p.commune)));

  const filteredProperties = properties.filter((property) => {
    if (property.statut !== "libre") return false;
    const matchSearch = property.titre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      property.adresse.toLowerCase().includes(searchTerm.toLowerCase()) ||
      property.ville.toLowerCase().includes(searchTerm.toLowerCase()) ||
      property.commune.toLowerCase().includes(searchTerm.toLowerCase());
    const matchVille = selectedVille === "all" || property.ville === selectedVille;
    const matchCommune = selectedCommune === "all" || property.commune === selectedCommune;
    const matchTab = activeTab === "all" || property.categorie === activeTab;
    return matchSearch && matchVille && matchCommune && matchTab;
  });

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggedIn(true);
    setLoginOpen(false);
    toast({
      title: isSignup ? "Inscription réussie" : "Connexion réussie",
      description: "Bienvenue sur la plateforme.",
    });
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    toast({
      title: "Déconnexion",
      description: "Vous avez été déconnecté.",
    });
  };

  const handleViewDetails = (property: typeof properties[0]) => {
    setSelectedProperty(property);
    setDetailsOpen(true);
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingContact(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    toast({
      title: "Message envoyé",
      description: `Votre demande concernant "${selectedProperty?.titre}" a été envoyée avec succès.`,
    });
    setContactFormData({ nom: "", email: "", telephone: "", message: "" });
    setDetailsOpen(false);
    setIsSubmittingContact(false);
  };

  const handleServiceContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingService(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    toast({
      title: "Message envoyé",
      description: "Votre message a été envoyé au service client.",
    });
    setContactFormData({ nom: "", email: "", telephone: "", message: "" });
    setIsSubmittingService(false);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Home className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">ImmoBien</h1>
          </div>
          
          <div className="flex items-center gap-4">
            {isLoggedIn ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline">Mon Compte</Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>Mes favoris</DropdownMenuItem>
                  <DropdownMenuItem>Mes recherches</DropdownMenuItem>
                  <DropdownMenuItem onClick={handleLogout}>
                    Se déconnecter
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline">Connexion / Inscription</Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64 p-4">
                  <div className="space-y-2">
                    <Button 
                      className="w-full" 
                      onClick={() => { setIsSignup(false); setLoginOpen(true); }}
                    >
                      Se connecter
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => { setIsSignup(true); setLoginOpen(true); }}
                    >
                      S'inscrire
                    </Button>
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="space-y-6">
          <div>
            <h2 className="text-3xl font-bold text-foreground">Trouvez votre bien idéal</h2>
            <p className="text-muted-foreground mt-2">
              Explorez nos offres de location et de vente
            </p>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <div className="flex justify-center">
              <TabsList>
                <TabsTrigger value="all">Tous</TabsTrigger>
                <TabsTrigger value="location">Locations</TabsTrigger>
                <TabsTrigger value="vente">Ventes</TabsTrigger>
              </TabsList>
            </div>

            {/* Filters */}
            <div className="grid gap-4 md:grid-cols-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={selectedVille} onValueChange={(value) => {
              setSelectedVille(value);
              setSelectedCommune("all");
            }}>
              <SelectTrigger>
                <SelectValue placeholder="Toutes les villes" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes les villes</SelectItem>
                {villes.map((ville) => (
                  <SelectItem key={ville} value={ville}>{ville}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select 
              value={selectedCommune} 
              onValueChange={setSelectedCommune}
              disabled={selectedVille === "all"}
            >
              <SelectTrigger>
                <SelectValue placeholder="Toutes les communes" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes les communes</SelectItem>
                {communes.map((commune) => (
                  <SelectItem key={commune} value={commune}>{commune}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            </div>

            <TabsContent value={activeTab}>
              {/* Properties Grid */}
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredProperties.map((property) => (
              <Card key={property.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="aspect-video overflow-hidden bg-muted">
                  <img
                    src={property.image}
                    alt={property.titre}
                    className="w-full h-full object-cover"
                  />
                </div>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground line-clamp-1">
                        {property.titre}
                      </h3>
                      <p className="text-xs text-muted-foreground mt-1">
                        {property.ville} • {property.commune}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {property.categorie === "location" ? "Location" : "Vente"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-start gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                    <span className="line-clamp-1">{property.adresse}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="text-sm">
                      <span className="text-foreground font-medium">{property.type}</span>
                      <span className="text-muted-foreground"> • {property.superficie} m²</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-border">
                    <span className="text-sm text-muted-foreground">
                      {property.categorie === "location" ? "Loyer/mois" : "Prix"}
                    </span>
                    <span className="text-lg font-bold text-primary">
                      {property.prix.toLocaleString()} €
                    </span>
                  </div>
                  <Button className="w-full" onClick={() => handleViewDetails(property)}>
                    <Info className="h-4 w-4 mr-2" />
                    Voir les informations
                  </Button>
                </CardContent>
              </Card>
            ))}
              </div>

              {filteredProperties.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">Aucun bien disponible pour ces critères</p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>

        {/* Service Client Form */}
        <div className="mt-16 max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <h3 className="text-2xl font-bold text-foreground">Contactez notre service client</h3>
              <p className="text-muted-foreground">Une question ? Nous sommes là pour vous aider.</p>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleServiceContact} className="space-y-4">
                <div className="grid gap-2">
                  <Label htmlFor="service-nom">Nom complet *</Label>
                  <Input
                    id="service-nom"
                    value={contactFormData.nom}
                    onChange={(e) => setContactFormData({ ...contactFormData, nom: e.target.value })}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="service-email">Email *</Label>
                  <Input
                    id="service-email"
                    type="email"
                    value={contactFormData.email}
                    onChange={(e) => setContactFormData({ ...contactFormData, email: e.target.value })}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="service-telephone">Téléphone *</Label>
                  <Input
                    id="service-telephone"
                    type="tel"
                    value={contactFormData.telephone}
                    onChange={(e) => setContactFormData({ ...contactFormData, telephone: e.target.value })}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="service-message">Message *</Label>
                  <Textarea
                    id="service-message"
                    value={contactFormData.message}
                    onChange={(e) => setContactFormData({ ...contactFormData, message: e.target.value })}
                    rows={5}
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={isSubmittingService}>
                  {isSubmittingService ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Envoi en cours...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Envoyer le message
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Property Details Dialog */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          {selectedProperty && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedProperty.titre}</DialogTitle>
                <DialogDescription>
                  {selectedProperty.ville} • {selectedProperty.commune}
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4">
                <div className="aspect-video overflow-hidden rounded-lg">
                  <img
                    src={selectedProperty.image}
                    alt={selectedProperty.titre}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <h4 className="font-semibold text-sm text-muted-foreground">Type</h4>
                    <p className="text-foreground">{selectedProperty.type}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-muted-foreground">Catégorie</h4>
                    <p className="text-foreground capitalize">{selectedProperty.categorie}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-muted-foreground">Superficie</h4>
                    <p className="text-foreground">{selectedProperty.superficie} m²</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-muted-foreground">Prix</h4>
                    <p className="text-primary font-bold text-xl">{selectedProperty.prix.toLocaleString()} €</p>
                  </div>
                  <div className="md:col-span-2">
                    <h4 className="font-semibold text-sm text-muted-foreground">Adresse</h4>
                    <p className="text-foreground">{selectedProperty.adresse}, {selectedProperty.commune}, {selectedProperty.ville}</p>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <h4 className="font-semibold mb-4">Je suis intéressé(e) par ce bien</h4>
                  <form onSubmit={handleContactSubmit} className="space-y-4">
                    <div className="grid gap-2">
                      <Label htmlFor="nom">Nom complet *</Label>
                      <Input
                        id="nom"
                        value={contactFormData.nom}
                        onChange={(e) => setContactFormData({ ...contactFormData, nom: e.target.value })}
                        required
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="email">Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={contactFormData.email}
                        onChange={(e) => setContactFormData({ ...contactFormData, email: e.target.value })}
                        required
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="telephone">Téléphone *</Label>
                      <Input
                        id="telephone"
                        type="tel"
                        value={contactFormData.telephone}
                        onChange={(e) => setContactFormData({ ...contactFormData, telephone: e.target.value })}
                        required
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="message">Message (optionnel)</Label>
                      <Textarea
                        id="message"
                        value={contactFormData.message}
                        onChange={(e) => setContactFormData({ ...contactFormData, message: e.target.value })}
                        rows={3}
                        placeholder="Précisez votre demande..."
                      />
                    </div>
                    <DialogFooter>
                      <Button type="button" variant="outline" onClick={() => setDetailsOpen(false)}>
                        Fermer
                      </Button>
                      <Button type="submit" disabled={isSubmittingContact}>
                        {isSubmittingContact ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Envoi...
                          </>
                        ) : (
                          <>
                            <Send className="h-4 w-4 mr-2" />
                            Envoyer un message
                          </>
                        )}
                      </Button>
                    </DialogFooter>
                  </form>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Auth Dialog */}
      <Dialog open={loginOpen} onOpenChange={setLoginOpen}>
        <DialogContent>
          <form onSubmit={handleAuth}>
            <DialogHeader>
              <DialogTitle>{isSignup ? "Créer un compte" : "Se connecter"}</DialogTitle>
              <DialogDescription>
                {isSignup 
                  ? "Créez un compte pour sauvegarder vos recherches" 
                  : "Connectez-vous pour accéder à votre espace"}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              {isSignup && (
                <div className="grid gap-2">
                  <Label htmlFor="name">Nom complet</Label>
                  <Input id="name" placeholder="Jean Dupont" required />


                    <Label htmlFor="contact">Contact</Label>
                  <Input id="contact" placeholder="Contact" required />
                </div>
                
              )}
              <div className="grid gap-2">
                
                </div>
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="exemple@email.com" required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="password">Mot de passe</Label>
                <Input id="password" type="password" required />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setLoginOpen(false)}>
                Annuler
              </Button>
              <Button type="submit">
                {isSignup ? "S'inscrire" : "Se connecter"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
