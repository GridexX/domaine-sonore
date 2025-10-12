"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Calendar, MapPin, Clock, Users, Music, Share2, Heart, ExternalLink } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";

import Navbar from "@/components/ui/navbar";
import api from "@/api/api";
import { Params } from "next/dist/server/request/params";
import { ParamsProps } from "@/app/admin/edit-event/[id]";
import { Event } from "@/components/ui/eventcard";
import { useFirstLoad } from "@/hooks/useFirstLoad";

export default function EventDetailsPage({id}: ParamsProps) {
  const [event, setEvent] = useState<Event | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const params = useParams();
  const router = useRouter();
  const eventId = params.id as string;
  const { isFirstLoad } = useFirstLoad();

  useEffect(() => {
    if (!eventId) return;

    api.get(`/events/${eventId}`)
      .then(response => {
        setEvent(response.data);
      })
      .catch(error => {
        console.error("Error fetching event:", error);
        setError("Événement introuvable");
      })
      .finally(() => setIsLoading(false));
  }, [eventId]);

  const formatEventDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const shareEvent = async() => {
    if(event === null) return;
    try {
      await navigator.share({
        title: event.title,
        text: event.description,
        url: window.location.href
      });
    } catch (error) {
      alert("Le partage n'est pas supporté sur ce navigateur.");
    }
  }

  const formatEventTime = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    return `${start.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} - ${end.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;
  };

  const isEventUpcoming = (startDate: string) => {
    return new Date(startDate) > new Date();
  };

  const isNewEvent = (createdAt: string) => {
    const created = new Date(createdAt);
    const now = new Date();
    const diffDays = (now.getTime() - created.getTime()) / (1000 * 3600 * 24);
    return diffDays <= 7;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Chargement de l'événement...</p>
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="mb-6">
            <Calendar className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-white mb-2">Événement non trouvé</h1>
            <p className="text-gray-400">{error || "L'événement demandé n'existe pas ou a été supprimé."}</p>
          </div>
          <Button
            onClick={() => router.back()}
            variant="outline"
            className="border-blue-500/50 text-blue-300 hover:text-white hover:border-blue-400"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white overflow-hidden relative font-poppins">
      {/* Enhanced animated background with starfield and grid - Blue theme */}
      <div className="fixed inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-950/20 via-black to-cyan-950/20"></div>
        
        {/* Animated blobs */}
        <div className="absolute inset-0">
          <div className="absolute top-0 -left-4 w-48 md:w-96 h-48 md:h-96 bg-blue-500/20 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
          <div className="absolute top-0 -right-4 w-48 md:w-96 h-48 md:h-96 bg-cyan-500/20 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000"></div>
          <div className="absolute -bottom-8 left-20 w-48 md:w-96 h-48 md:h-96 bg-sky-500/20 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-4000"></div>
          <div className="absolute bottom-0 right-20 w-48 md:w-96 h-48 md:h-96 bg-teal-500/20 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-6000"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-48 md:w-96 h-48 md:h-96 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-pulse"></div>
        </div>

        {/* Animated grid overlay - Blue theme */}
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

        {/* Starfield effect with blue tint */}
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
          
          {/* Back Button */}
          <div className={`mb-8 ${isFirstLoad ? 'animate-fade-in-down opacity-0' : ''}`}>
            <Button
              onClick={() => router.back()}
              variant="ghost"
              className="text-blue-300 hover:text-white mb-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Retour
            </Button>
          </div>

          {/* Event Header */}
          <div className="max-w-6xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 mb-12">
              {/* Event Image */}
              <div className={`relative ${isFirstLoad ? 'animate-fade-in-up opacity-0 animation-delay-200' : ''}`}>
                {/* Mobile View Optimization */}
                <div className="block md:hidden">
                  {/* Mobile: Image as background with gradient overlay and title */}
                  <div 
                    className="relative w-full h-64 bg-cover bg-center rounded-2xl overflow-hidden"
                    style={{ backgroundImage: `url(${event.imageUrl})` }}
                  >
                    {/* Black to transparent gradient from bottom to top */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
                    
                      {/* Title with gradient effect like main page */}
                      <div className="absolute bottom-4 left-4 right-4">
                        <h1 className="text-2xl font-black leading-tight relative">
                          <span className="absolute inset-0 bg-gradient-to-r from-blue-600 via-cyan-600 to-sky-600 blur-2xl opacity-40 animate-pulse"></span>
                          <span className="relative bg-gradient-to-r from-white via-blue-100 to-white bg-clip-text text-transparent bg-300% animate-gradient">
                            {event.title}
                          </span>
                        </h1>
                      </div>
                    
                    {/* Status badges */}
                    <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                      {isEventUpcoming(event.startDate) ? (
                        <Badge className="bg-emerald-500/90 text-white">
                          À venir
                        </Badge>
                      ) : (
                        <Badge className="bg-gray-500/90 text-white">
                          Passé
                        </Badge>
                      )}
                      {isNewEvent(event.createdAt) && (
                        <Badge className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white">
                          Nouveau
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
                
                {/* Desktop View */}
                <div className="hidden md:block">
                  <div className="relative w-full h-64 md:h-96 rounded-2xl overflow-hidden shadow-2xl shadow-blue-500/20">
                    <Image
                      src={event.imageUrl}
                      alt={event.title}
                      fill
                      className="object-cover"
                      priority
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    
                    {/* Status badges */}
                    <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                      {isEventUpcoming(event.startDate) ? (
                        <Badge className="bg-emerald-500/90 text-white">
                          À venir
                        </Badge>
                      ) : (
                        <Badge className="bg-gray-500/90 text-white">
                          Passé
                        </Badge>
                      )}
                      {isNewEvent(event.createdAt) && (
                        <Badge className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white">
                          Nouveau
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Event Info */}
              <div className={`flex flex-col justify-center ${isFirstLoad ? 'animate-fade-in-up opacity-0 animation-delay-400' : ''}`}>
                {/* Desktop title (hidden on mobile) */}
                <div className="hidden md:block mb-6">
                  <h1 className="text-3xl md:text-5xl font-black mb-4 leading-tight">
                    <span className="bg-gradient-to-r from-white via-blue-100 to-cyan-200 bg-clip-text text-transparent">
                      {event.title}
                    </span>
                  </h1>
                  
                  <p className="text-xl text-gray-300 mb-6 leading-relaxed">
                    {event.description}
                  </p>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-2 mb-8">
                    {event.tags.map((tag, index) => (
                      <Badge
                        key={index}
                        className="bg-blue-500/20 text-blue-300 border border-blue-500/30 px-3 py-1 hover:bg-blue-500/30 transition-colors"
                      >
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Mobile simplified info (visible only on mobile) */}
                <div className="block md:hidden mb-6">
                  <p className="text-lg text-gray-300 mb-4 leading-relaxed">
                    {event.description}
                  </p>
                  
                  {/* Tags */}
                  <div className="flex flex-wrap gap-2 mb-6">
                    {event.tags.map((tag, index) => (
                      <Badge
                        key={index}
                        className="bg-blue-500/20 text-blue-300 border border-blue-500/30 px-2 py-1 text-sm hover:bg-blue-500/30 transition-colors"
                      >
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  
                  {/* Simplified date/time info like event list */}
                  <div className="bg-black/40 border border-blue-500/20 backdrop-blur-2xl p-4 rounded-xl mb-4">
                    <div className="space-y-3">
                      {/* Date and time row */}
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Calendar className="w-4 h-4 text-white" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-white truncate">{formatEventDateTime(event.startDate)}</p>
                          <p className="text-xs text-gray-400">{formatEventTime(event.startDate, event.endDate)}</p>
                        </div>
                      </div>
                      
                      {/* Location row */}
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-gradient-to-br from-cyan-500 to-sky-500 rounded-lg flex items-center justify-center flex-shrink-0">
                          <MapPin className="w-4 h-4 text-white" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-white truncate">{event.location}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Desktop Event Details Cards (hidden on mobile) */}
                <div className="hidden md:block">
                  <div className="grid grid-cols-1 gap-4">
                    <Card className="bg-black/40 border-blue-500/20 backdrop-blur-2xl p-6 rounded-xl">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                          <Calendar className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-white mb-1">Date et heure</h3>
                          <p className="text-gray-400">{formatEventDateTime(event.startDate)}</p>
                          <p className="text-sm text-gray-500">{formatEventTime(event.startDate, event.endDate)}</p>
                        </div>
                      </div>
                    </Card>

                    <Card className="bg-black/40 border-cyan-500/20 backdrop-blur-2xl p-6 rounded-xl">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-sky-500 rounded-xl flex items-center justify-center">
                          <MapPin className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-white mb-1">Lieu</h3>
                          <p className="text-gray-400">{event.location}</p>
                        </div>
                      </div>
                    </Card>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className={`flex flex-wrap gap-4 mt-8 ${isFirstLoad ? 'animate-fade-in-up opacity-0 animation-delay-600' : ''}`}>
                  {isEventUpcoming(event.startDate) && (
                    <Button className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white px-8 py-3 rounded-xl font-semibold transition-all duration-300 hover:scale-105">
                      <Heart className="w-5 h-5 mr-2" />
                      Intéressé
                    </Button>
                  )}
                  
                  <Button
                    variant="outline"
                    className="border-blue-500/50 text-blue-300 hover:text-white hover:border-blue-400 px-6 py-3 rounded-xl"
                    onClick={() => shareEvent()}
                  >
                    <Share2 className="w-5 h-5 mr-2" />
                    Partager
                  </Button>
                </div>
              </div>
            </div>

            {/* Event Content */}
            <div className={`max-w-4xl mx-auto ${isFirstLoad ? 'animate-fade-in-up opacity-0 animation-delay-800' : ''}`}>
              <Card className="bg-black/40 border-blue-500/20 backdrop-blur-2xl p-8 md:p-12 rounded-2xl">
                <div className="mb-8">
                  <h2 className="text-2xl md:text-3xl font-bold mb-6 bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">
                    Détails de l'événement
                  </h2>
                </div>
                
                <div className="prose prose-invert prose-blue max-w-none">
                  <div className="text-gray-300 leading-relaxed">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      rehypePlugins={[rehypeHighlight]}
                      components={{
                      h1: ({node, ...props}) => <h1 className="text-2xl md:text-3xl font-bold text-white mb-4" {...props} />,
                      h2: ({node, ...props}) => <h2 className="text-xl md:text-2xl font-bold text-white mb-3 mt-6" {...props} />,
                      h3: ({node, ...props}) => <h3 className="text-lg md:text-xl font-semibold text-white mb-2 mt-4" {...props} />,
                      p: ({node, ...props}) => <p className="text-gray-300 mb-4 leading-relaxed" {...props} />,
                      a: ({node, ...props}) => (
                        <a 
                          className="text-blue-400 hover:text-blue-300 underline transition-colors inline-flex items-center gap-1" 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          {...props}
                        >
                          {props.children}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ),
                      ul: ({node, ...props}) => <ul className="text-gray-300 mb-4 ml-6 space-y-1" {...props} />,
                      ol: ({node, ...props}) => <ol className="text-gray-300 mb-4 ml-6 space-y-1" {...props} />,
                      li: ({node, ...props}) => <li className="text-gray-300" {...props} />,
                      blockquote: ({node, ...props}) => (
                        <blockquote className="border-l-4 border-blue-500 pl-4 italic text-gray-400 my-4" {...props} />
                      ),
                      code: ({node, ...props}) => (
                        <code className="bg-blue-900/30 text-blue-300 px-1 py-0.5 rounded text-sm" {...props} />
                      ),
                      pre: ({node, ...props}) => (
                        <pre className="bg-black/60 border border-blue-500/20 rounded-xl p-4 overflow-x-auto my-4" {...props} />
                      ),
                    }}
                  >
                    {event.content + "\n\n ### Test Title"}
                  </ReactMarkdown>
                  </div>
                </div>
              </Card>
            </div>

            {/* Related Events or Call to Action */}
            <div className={`max-w-4xl mx-auto mt-12 text-center ${isFirstLoad ? 'animate-fade-in-up opacity-0 animation-delay-1000' : ''}`}>
              <Card className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border-blue-500/20 backdrop-blur-2xl p-8 rounded-2xl">
                <Music className="w-12 h-12 text-blue-400 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-white mb-2">Envie d'en découvrir plus ?</h3>
                <p className="text-gray-400 mb-6">
                  Découvrez tous nos événements et ne manquez aucune de nos soirées groovy !
                </p>
                <Button
                  onClick={() => router.push('/events')}
                  className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white px-8 py-3 rounded-xl font-semibold transition-all duration-300 hover:scale-105"
                >
                  Voir tous les événements
                  <ArrowLeft className="w-5 h-5 ml-2 rotate-180" />
                </Button>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}