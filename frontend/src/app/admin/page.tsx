"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Shield, Lock, Key, ArrowRight, CheckCircle, AlertCircle, Users } from "lucide-react";
import Navbar from "@/components/ui/navbar";
import { useFirstLoad } from "@/hooks/useFirstLoad";
import api from "@/api/api";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [token, setToken] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const { isFirstLoad } = useFirstLoad();
  const router = useRouter();

  useEffect(() => {
    // Check if admin token exists in localStorage
    const savedToken = localStorage.getItem('admin-token');
    if (savedToken) {
      setIsAuthenticated(true);
      setToken(savedToken);
    }
  }, []);

  const handleTokenSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token.trim()) {
      setError("Veuillez entrer un token");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await api.post('/api/login', { token });
      if (response.status === 200) {
        localStorage.setItem('admin-token', token);
        setIsAuthenticated(true);
      } else {
        setError("Token invalide");
      }
    } catch (err) {
      setError("Erreur de connexion");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('admin-token');
    setIsAuthenticated(false);
    setToken("");
  };

  return (
    <div className="min-h-screen bg-black text-white overflow-hidden relative font-poppins">
      {/* Enhanced animated background - Blue theme */}
      <div className="fixed inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-950/20 via-black to-cyan-950/20"></div>
        <div className="absolute inset-0">
          <div className="absolute top-0 -left-4 w-48 md:w-96 h-48 md:h-96 bg-blue-500/20 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
          <div className="absolute top-0 -right-4 w-48 md:w-96 h-48 md:h-96 bg-cyan-500/20 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000"></div>
          <div className="absolute -bottom-8 left-20 w-48 md:w-96 h-48 md:h-96 bg-sky-500/20 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-4000"></div>
          <div className="absolute bottom-0 right-20 w-48 md:w-96 h-48 md:h-96 bg-teal-500/20 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-6000"></div>
        </div>

        {/* Animated grid overlay */}
        <div
          className="absolute inset-0 opacity-10 md:opacity-20"
          style={{
            backgroundImage: `
              linear-gradient(rgba(59, 130, 246, 0.3) 1px, transparent 1px),
              linear-gradient(90deg, rgba(59, 130, 246, 0.3) 1px, transparent 1px)
            `,
            backgroundSize: '40px 40px',
            animation: 'grid 20s linear infinite'
          }}
        />

        {/* Optimized starfield effect - reduced from 30 to 15 elements */}
        <div className="absolute inset-0">
          {[...Array(15)].map((_, i) => (
            <div
              key={i}
              className="absolute bg-blue-200 rounded-full animate-pulse"
              style={{
                width: ((i % 3) + 1) + 'px',
                height: ((i % 3) + 1) + 'px',
                top: ((i * 17) % 100) + '%',
                left: ((i * 23) % 100) + '%',
                animationDelay: ((i % 5) * 1) + 's',
                animationDuration: ((i % 3) + 2) + 's'
              }}
            />
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10">
        <div className="container mx-auto px-4 md:px-6 py-8">
          <Navbar />
          
          {!isAuthenticated ? (
            <>
              {/* Header Section */}
              <div className={`text-center mb-12 md:mb-16 ${isFirstLoad ? 'animate-fade-in-up' : ''}`}>
                <div className="mb-6 md:mb-8">
                  <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 backdrop-blur-sm border border-blue-500/20 rounded-full px-4 md:px-6 py-2 md:py-3">
                    <span className="relative inline-block">
                      <span className="absolute inset-0 w-4 h-4 bg-gradient-to-r from-blue-400 to-cyan-400 rounded-full animate-pulse-glow"></span>
                      <Shield className="w-4 h-4 opacity-100 animate-pulse" />
                    </span>
                    <span className="text-blue-300 text-xs md:text-sm font-medium">Administration</span>
                  </div>
                </div>

                <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black mb-6 leading-none tracking-tight">
                  <span className="relative inline-block">
                    <span className="absolute inset-0 bg-gradient-to-r from-blue-600 via-cyan-600 to-sky-600 blur-2xl opacity-40 animate-pulse"></span>
                    <span className="relative bg-gradient-to-r from-white via-blue-100 to-white bg-clip-text text-transparent bg-300% animate-gradient">
                      Panel Admin
                    </span>
                  </span>
                </h1>

                <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
                  Accédez au panel d'administration pour gérer les événements
                </p>
              </div>

              {/* Login Form */}
              <div className={`max-w-md mx-auto ${isFirstLoad ? 'animate-fade-in-up opacity-0 animation-delay-400' : ''}`}>
                <Card className="bg-black/40 border-blue-500/20 backdrop-blur-2xl p-8 rounded-2xl">
                  <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl mx-auto mb-4 flex items-center justify-center">
                      <Lock className="w-8 h-8 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-2">Authentification</h2>
                    <p className="text-gray-400">Entrez votre token d'administration</p>
                  </div>

                  <form onSubmit={handleTokenSubmit} className="space-y-6">
                    <div>
                      <label htmlFor="token" className="block text-sm font-medium text-gray-300 mb-2">
                        Token Admin
                      </label>
                      <div className="relative">
                        <Key className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                          id="token"
                          type="password"
                          value={token}
                          onChange={(e) => setToken(e.target.value)}
                          className="w-full pl-12 pr-4 py-3 bg-blue-950/20 border border-blue-500/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20"
                          placeholder="Entrez votre token..."
                          required
                        />
                      </div>
                    </div>

                    {error && (
                      <div className="flex items-center space-x-2 text-red-400 text-sm">
                        <AlertCircle className="w-4 h-4" />
                        <span>{error}</span>
                      </div>
                    )}

                    <Button
                      type="submit"
                      disabled={isLoading}
                      className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white py-3 rounded-xl font-semibold transition-all duration-300 hover:scale-105"
                    >
                      {isLoading ? (
                        <div className="flex items-center justify-center space-x-2">
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                          <span>Vérification...</span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center space-x-2">
                          <span>Se connecter</span>
                          <ArrowRight className="w-4 h-4" />
                        </div>
                      )}
                    </Button>
                  </form>
                </Card>
              </div>
            </>
          ) : (
            <>
              {/* Authenticated Dashboard */}
              <div className={`text-center mb-12 md:mb-16 ${isFirstLoad ? 'animate-fade-in-up' : ''}`}>
                <div className="mb-6 md:mb-8">
                  <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-green-500/10 to-blue-500/10 backdrop-blur-sm border border-green-500/20 rounded-full px-4 md:px-6 py-2 md:py-3">
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    <span className="text-green-300 text-xs md:text-sm font-medium">Connecté</span>
                  </div>
                </div>

                <h1 className="text-4xl sm:text-5xl md:text-6xl font-black mb-6 leading-none tracking-tight">
                  <span className="relative inline-block">
                    <span className="absolute inset-0 bg-gradient-to-r from-blue-600 via-cyan-600 to-sky-600 blur-2xl opacity-40 animate-pulse"></span>
                    <span className="relative bg-gradient-to-r from-white via-blue-100 to-white bg-clip-text text-transparent">
                      Dashboard Admin
                    </span>
                  </span>
                </h1>
              </div>

              {/* Admin Actions */}
              <div className={`max-w-4xl mx-auto grid md:grid-cols-3 gap-6 ${isFirstLoad ? 'animate-fade-in-up opacity-0 animation-delay-400' : ''}`}>
                <Card 
                className="group bg-black/40 border-blue-500/20 backdrop-blur-2xl p-8 rounded-2xl hover:border-blue-400/60 transition-all duration-300 cursor-pointer">
                  <Link href="/admin/create-event" className="text-center flex flex-col items-center">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl mx-auto mb-6 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-4">Créer un événement</h3>
                    <p className="text-gray-400 mb-6">Ajouter un nouvel événement au calendrier</p>
                    <Button
                      onClick={() => router.push('/admin/create-event')}
                      className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white px-6 py-2 rounded-lg"
                    >
                      Créer
                    </Button>
                  </Link>
                </Card>

                <Card 
                className="group bg-black/40 border-blue-500/20 backdrop-blur-2xl p-8 rounded-2xl hover:border-blue-400/60 transition-all duration-300 cursor-pointer">
                  <Link href="/events" className="text-center flex flex-col items-center">
                    <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl mx-auto mb-6 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-4">Gérer les événements</h3>
                    <p className="text-gray-400 mb-6">Modifier ou supprimer des événements existants</p>
                    <Button
                      onClick={() => router.push('/events')}
                      className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-6 py-2 rounded-lg"
                    >
                      Gérer
                    </Button>
                  </Link>
                </Card>

                <Card 
                className="group bg-black/40 border-blue-500/20 backdrop-blur-2xl p-8 rounded-2xl hover:border-blue-400/60 transition-all duration-300 cursor-pointer">
                  <Link href="/users" className="text-center flex flex-col items-center">
                    <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl mx-auto mb-6 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <Users className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-4">Gérer les utilisateurs</h3>
                    <p className="text-gray-400 mb-6">Voir la liste des utilisateurs existants</p>
                    <Button
                      onClick={() => router.push('/events')}
                      className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-6 py-2 rounded-lg"
                    >
                      Voir
                    </Button>
                  </Link>
                </Card>
              </div>

              {/* Logout Button */}
              <div className="text-center mt-12">
                <Button
                  onClick={handleLogout}
                  variant="outline"
                  className="border-red-500/50 text-red-400 hover:bg-red-500/10 hover:border-red-400"
                >
                  Se déconnecter
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}