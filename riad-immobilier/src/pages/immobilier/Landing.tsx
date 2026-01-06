import { Building2, Shield, TrendingUp, Users, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30">
      {/* Header */}
      <header className="border-b border-border bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">ImmoGest</h1>
          </div>
          <Link to="/login">
            <Button variant="default" className="gap-2">
              Connexion
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-6 py-20 text-center">
        <div className="max-w-3xl mx-auto space-y-6">
          <h2 className="text-5xl font-bold text-foreground leading-tight">
            Gérez vos biens immobiliers en toute simplicité
          </h2>
          <p className="text-xl text-muted-foreground">
            ImmoGest est la solution complète pour la gestion locative professionnelle. 
            Propriétaires, locataires, paiements et commissions centralisés en un seul endroit.
          </p>
          <div className="flex gap-4 justify-center">
            <Link to="/login">
              <Button size="lg" className="gap-2 text-lg px-8 py-6">
                Espace Gestion
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
            <Link to="/visiteurs">
              <Button size="lg" variant="outline" className="gap-2 text-lg px-8 py-6">
                Chercher un bien
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-6 py-16">
        <h3 className="text-3xl font-bold text-center mb-12 text-foreground">
          Nos fonctionnalités
        </h3>
        <div className="grid md:grid-cols-3 gap-8">
          <Card className="border-2 hover:border-primary transition-colors">
            <CardContent className="pt-6 text-center space-y-4">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                <Building2 className="h-8 w-8 text-primary" />
              </div>
              <h4 className="text-xl font-semibold text-foreground">Gestion des logements</h4>
              <p className="text-muted-foreground">
                Gérez tous vos biens immobiliers avec un suivi détaillé et des photos
              </p>
            </CardContent>
          </Card>

          <Card className="border-2 hover:border-primary transition-colors">
            <CardContent className="pt-6 text-center space-y-4">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                <Users className="h-8 w-8 text-primary" />
              </div>
              <h4 className="text-xl font-semibold text-foreground">Locataires & Propriétaires</h4>
              <p className="text-muted-foreground">
                Centralisez toutes les informations de vos contacts en un seul endroit
              </p>
            </CardContent>
          </Card>

          <Card className="border-2 hover:border-primary transition-colors">
            <CardContent className="pt-6 text-center space-y-4">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                <TrendingUp className="h-8 w-8 text-primary" />
              </div>
              <h4 className="text-xl font-semibold text-foreground">Suivi financier</h4>
              <p className="text-muted-foreground">
                Devis, paiements et commissions suivis automatiquement
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Admin Features */}
      <section className="container mx-auto px-6 py-16 bg-muted/50 rounded-lg my-12">
        <div className="max-w-2xl mx-auto text-center space-y-6">
          <Shield className="h-16 w-16 text-primary mx-auto" />
          <h3 className="text-3xl font-bold text-foreground">
            Gestion multi-rôles
          </h3>
          <p className="text-lg text-muted-foreground">
            Accès administrateur avec gestion complète ou accès employé avec permissions limitées. 
            Chaque membre de votre équipe a accès aux outils dont il a besoin.
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-6 py-20 text-center">
        <div className="max-w-2xl mx-auto space-y-6">
          <h3 className="text-4xl font-bold text-foreground">
            Prêt à simplifier votre gestion immobilière ?
          </h3>
          <p className="text-xl text-muted-foreground">
            Rejoignez ImmoGest dès aujourd'hui et découvrez une nouvelle façon de gérer vos biens
          </p>
          <Link to="/login">
            <Button size="lg" className="gap-2 text-lg px-8 py-6">
              Accéder à l'application
              <ArrowRight className="h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-background py-8">
        <div className="container mx-auto px-6 text-center text-muted-foreground">
          <p>© 2025 ImmoGest. Tous droits réservés.</p>
        </div>
      </footer>
    </div>
  );
}
