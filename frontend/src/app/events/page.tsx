"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Calendar, MapPin, Clock, Music, Star, Instagram, Headphones, Filter, Search, X, LoaderCircle, Edit3 } from "lucide-react";

import api from "@/api/api";
import Navbar from "@/components/ui/navbar";
import { EventCard } from "@/components/ui/eventcard";
import { formatDate } from "@/lib/utils";


type Event = {
  id: string;
  imageUrl: string;
  title: string;
  tags: string[];
  location: string;
  description: string;
  content: string;
  startDate: string;
  endDate: string;
  createdAt: string;
};

export default function EventsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTag, setSelectedTag] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [events, setEvents] = useState<Event[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    // Check if user is admin
    const token = localStorage.getItem('admin-token');
    setIsAdmin(!!token);

    // Fetch events from the backend API
    api.get("/events", { headers: { 'Authorization': token ? `Bearer ${token}` : '' } })
      .then(response => setEvents(response.data))
      .catch(error => console.error("Error fetching events:", error))
      .finally(() => setIsLoading(false));
  }, [setEvents]);

  // Mock events data based on the provided JSON structure
//   const events = [
//     {
//       id: "a1b2c3d4e5f6",
//       imageUrl: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&q=80",
//       title: "Soirée Bass Music Experience",
//       tags: ["bass-music", "groovy", "underground"],
//       location: "Le Rockstore, Montpellier",
//       description: "Une soirée dédiée à la Bass Music avec nos DJs résidents. Préparez-vous à groover sur des rythmes endiablés !",
//       content: "Rejoignez-nous pour une nuit inoubliable de Bass Music avec GridexX, Djynn et DMO. Des beats groovy, une ambiance électrisante et une énergie incomparable vous attendent.",
//       startDate: "2025-09-20T21:00:00Z",
//       endDate: "2025-09-21T04:00:00Z",
//       createdAt: "2025-09-16T10:55:33.693556356Z"
//     },
//     {
//       id: "b2c3d4e5f6g7",
//       imageUrl: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800&q=80",
//       title: "House Vibes Session",
//       tags: ["house", "deep", "progressive"],
//       location: "Villa Rouge, Montpellier",
//       description: "Une session house avec Djynn aux platines. De la deep house à la progressive, laissez-vous emporter par le groove.",
//       content: "Djynn vous emmène dans un voyage sonore unique, fusionnant house de Detroit et Chicago dans une ambiance intimiste.",
//       startDate: "2024-11-15T20:00:00Z",
//       endDate: "2024-11-16T02:00:00Z",
//       createdAt: "2025-09-15T08:30:00.000Z"
//     },
//     {
//       id: "c3d4e5f6g7h8",
//       imageUrl: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&q=80",
//       title: "ElectroHouse Explosion",
//       tags: ["electro", "pop", "groovy"],
//       location: "L'Antirouille, Montpellier",
//       description: "DMO présente son univers ElectroHouse avec des influences Pop pour une soirée explosive !",
//       content: "Une soirée haute en couleur avec DMO et ses sets uniques mélangeant Pop et ElectroHouse pour faire vibrer le dancefloor.",
//       startDate: "2024-10-25T22:00:00Z",
//       endDate: "2024-10-26T05:00:00Z",
//       createdAt: "2025-09-14T15:20:00.000Z"
//     }
//   ];

  const allTags = [...new Set(events.flatMap(event => event.tags))];

  const filteredEvents = events.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         event.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTag = !selectedTag || event.tags.includes(selectedTag.toLowerCase());
    const futureEvent = new Date(event.endDate) >= new Date();
    if (searchTerm || selectedTag) {  
      return matchesSearch && matchesTag 
    }
    return futureEvent; 
  });


  const passedEvents = events.filter(event => new Date(event.endDate) < new Date());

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

        {/* Starfield effect */}
        <div className="absolute inset-0">
          {[...Array(30)].map((_, i) => (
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
            
          {/* Header Section */}
          <div className="text-center mb-12 md:mb-16 animate-fade-in-up">
            <div className="mb-6 md:mb-8">
              <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 backdrop-blur-sm border border-blue-500/20 rounded-full px-4 md:px-6 py-2 md:py-3">
                <span className="relative inline-block">
                  <span className="absolute inset-0 w-4 h-4 bg-gradient-to-r from-blue-400 to-cyan-400 rounded-full animate-pulse-glow"></span>
                  <Music className="w-4 h-4 opacity-100 animate-pulse" />
                </span>
                <span className="text-blue-300 text-xs md:text-sm font-medium">Nos Événements</span>
              </div>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black mb-6 leading-none tracking-tight">
              <span className="relative inline-block">
                <span className="absolute inset-0 bg-gradient-to-r from-blue-600 via-cyan-600 to-sky-600 blur-2xl opacity-40 animate-pulse"></span>
                <span className="relative bg-gradient-to-r from-white via-blue-100 to-white bg-clip-text text-transparent bg-300% animate-gradient">
                  Soirées Groovy
                </span>
              </span>
            </h1>

            <div className="flex items-center justify-center mb-6 md:mb-8">
              <div className="h-px bg-gradient-to-r from-transparent via-blue-500 to-transparent w-20 md:w-40 animate-expand"></div>
              <div className="mx-4 md:mx-6">
                <Star className="w-6 h-6 text-blue-400 animate-pulse" />
              </div>
              <div className="h-px bg-gradient-to-l from-transparent via-blue-500 to-transparent w-20 md:w-40 animate-expand"></div>
            </div>

            <p className="text-lg md:text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed">
              Découvrez nos événements exclusifs où la musique électronique est mise à l'honneur !
              Chaque soirée est une expérience unique créée par nos DJs passionnés.
            </p>
          </div>

          {/* Search and Filters */}
          <div className="mb-8 md:mb-12 animate-fade-in-up opacity-0 animation-delay-400">
            <div className="max-w-4xl mx-auto">
              <div className="flex flex-col md:flex-row gap-4 md:gap-6 mb-6">
                {/* Search Bar */}
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Rechercher un événement..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-black/40 border border-blue-500/20 rounded-xl px-12 py-4 text-white placeholder-gray-400 focus:border-blue-500/60 focus:outline-none backdrop-blur-md transition-all duration-300"
                  />
                </div>

                {/* Filter Toggle */}
                <Button
                  variant="outline"
                  onClick={() => setShowFilters(!showFilters)}
                  className="relative flex-shrink-0 self-center place-self-center border-blue-500/20 h-full m-0 p-0 text-blue-300 hover:border-blue-500/60 hover:text-white backdrop-blur-md px-6 py-4 rounded-xl"
                >
                  <Filter className="w-5 h-5 mr-2" />
                  Filtres
                </Button>
              </div>

              {/* Filter Tags */}
              {showFilters && (
                <div className="bg-black/40 backdrop-blur-md border border-blue-500/20 rounded-xl p-6 animate-fade-in-down">
                  <div className="flex flex-wrap gap-3">
                    <Button
                      variant={!selectedTag ? "default" : "outline"}
                      onClick={() => setSelectedTag("")}
                      className={`${!selectedTag ? 
                        'bg-gradient-to-r from-blue-600 to-cyan-600 text-white' : 
                        'border-blue-500/20 text-blue-300 hover:border-blue-500/60'
                      } px-4 py-2 rounded-lg transition-all duration-300`}
                    >
                      Tous
                    </Button>
                    {allTags.map(tag => (
                      <Button
                        key={tag}
                        variant={selectedTag === tag ? "default" : "outline"}
                        onClick={() => setSelectedTag(selectedTag === tag ? "" : tag)}
                        className={`${selectedTag === tag ? 
                          'bg-gradient-to-r from-blue-600 to-cyan-600 text-white' : 
                          'border-blue-500/20 text-blue-300 hover:border-blue-500/60'
                        } px-4 py-2 rounded-lg transition-all duration-300 capitalize`}
                      >
                        {tag}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Events Grid */}
          <div className="max-w-7xl mx-auto">
            {filteredEvents.length > 0 && (
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6 md:gap-8">
                {filteredEvents.map((event, index) => 
                  <EventCard event={event} index={index} isAdmin={isAdmin} />
                )}
              </div>
            )}

            {/* No Results Message */}
            {!isLoading && (searchTerm || selectedTag) && filteredEvents.length == 0 && (
              <div className="text-center py-16 md:py-24">
                <div className="mb-6">
                  <Calendar className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <h3 className="text-2xl font-bold text-gray-400 mb-2">Aucun événement trouvé</h3>
                  <p className="text-gray-500">Essayez de modifier vos critères de recherche</p>
                </div>
                
                {(searchTerm || selectedTag) && (
                  <Button
                    onClick={() => {
                      setSearchTerm("");
                      setSelectedTag("");
                    }}
                    variant="outline"
                    className="border-blue-500/20 text-blue-300 hover:border-blue-500/60 hover:text-white"
                  >
                    Réinitialiser les filtres
                  </Button>
                )}
              </div>
            )}
            {/* Loading display */}
            {isLoading && (
              <div className="text-center py-16 md:py-24 animate-fade-in-up opacity-0 animation-delay-400">
                <div className="mb-6">
                  <LoaderCircle className="w-16 h-16 text-gray-600 mx-auto mb-4 animate-spin" />
                  <h3 className="text-2xl font-bold text-gray-400 mb-2">Chargement des événements...</h3>
                </div>
              </div>
            )}
          </div>

          {/* Old events section */}
            {passedEvents.length > 0 && !searchTerm && !selectedTag && (
            <div className="max-w-7xl mx-auto mt-16 md:mt-24">
                <h2 className="text-3xl md:text-4xl font-bold mb-6 bg-gradient-to-r from-white via-blue-100 to-white bg-clip-text text-transparent animate-fade-in-up opacity-0 animation-delay-400">
                  Événements passés
                </h2>
                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6 md:gap-8">
                  {passedEvents.map((event, index) => 
                    <EventCard event={event} index={index} isAdmin={isAdmin} />
                  )}
                </div>
            </div>
            )}

          {/* CTA Section */}
          <div className="text-center mt-16 md:mt-24 animate-fade-in-up opacity-0 animation-delay-800">
            <div className="max-w-3xl mx-auto">
              <h2 className="text-3xl md:text-4xl font-bold mb-6 bg-gradient-to-r from-white via-blue-100 to-white bg-clip-text text-transparent">
                Restez connectés
              </h2>
              <p className="text-gray-400 text-lg mb-8">
                Suivez-nous sur nos réseaux sociaux pour ne manquer aucun de nos événements !
              </p>
              
              <div className="flex justify-center gap-6">
                <Button 
                  className="bg-gradient-to-r from-pink-600 to-pink-700 hover:from-pink-700 hover:to-pink-800 text-white px-6 py-3 rounded-xl transform transition-all duration-300 hover:scale-105"
                  onClick={() => window.open("https://www.instagram.com/domaine.sonore/", "_blank")}
                >
                  <Instagram className="w-5 h-5 mr-2" />
                  Instagram
                </Button>
                
                <Button 
                  className="bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 text-white px-6 py-3 rounded-xl transform transition-all duration-300 hover:scale-105"
                  onClick={() => window.open("https://soundcloud.com/domaine-sonore/", "_blank")}
                >
                  <Headphones className="w-5 h-5 mr-2" />
                  SoundCloud
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Custom styles */}
      <style jsx>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        
        @keyframes grid {
          0% { transform: translate(0, 0); }
          100% { transform: translate(40px, 40px); }
        }
        
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes fade-in-down {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes gradient {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        
        @keyframes pulse-glow {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.1); }
        }
        
        @keyframes expand {
          from { width: 0; }
          to { width: 100%; }
        }
        
        .animate-blob {
          animation: blob 7s infinite;
        }
        
        .animate-fade-in-up {
          animation: fade-in-up 1s ease-out forwards;
        }
        
        .animate-fade-in-down {
          animation: fade-in-down 0.5s ease-out forwards;
        }
        
        .animate-gradient {
          animation: gradient 3s ease infinite;
        }
        
        .animate-expand {
          animation: expand 1s ease-out;
        }
        
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        
        .animation-delay-6000 {
          animation-delay: 6s;
        }
        
        .animation-delay-400 {
          animation-delay: 0.4s;
        }
        
        .animation-delay-800 {
          animation-delay: 0.8s;
        }
        
        .bg-300% {
          background-size: 300% 300%;
        }

        .grayscale-filter {
          filter: grayscale(66%);
        }

      `}</style>
    </div>
  );
}