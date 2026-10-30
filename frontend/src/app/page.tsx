"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, FileText, Headphones, HeadphonesIcon, Instagram, Music,  Calendar, MapPin, Users, Spotlight } from "lucide-react";
import { Star } from "../components/ui/star";
import Image from "next/image";
import Link from "next/link";

import Navbar from "@/components/ui/navbar";
import api from "@/api/api";
import { Newsletter } from "@/components/ui/newsletter";
import { Event } from "@/components/ui/eventcard";

export default function Home() {
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([]);
  const [totalEvents, setTotalEvents] = useState(10);
  const [eventsLoading, setEventsLoading] = useState(true);
  
  useEffect(() => {
    // Fetch upcoming events
    api.get("/events")
      .then(response => {
        const events = response.data;
        setTotalEvents(events.length);
        const futureEvents = events.filter((event: Event) => new Date(event.startDate) > new Date());
        setUpcomingEvents(futureEvents.slice(0, 3)); // Show only 3 upcoming events
      })
      .catch(error => console.error("Error fetching events:", error))
      .finally(() => setEventsLoading(false));
  }, []);

  const formatEventDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const isNewEvent = (createdAt: string) => {
    const created = new Date(createdAt);
    const now = new Date();
    const diffDays = (now.getTime() - created.getTime()) / (1000 * 3600 * 24);
    return diffDays <= 7; // Event is "new" if created within 7 days
  };


  return (
    <>
      {/* Enhanced animated background with multiple layers - Blue theme */}
      <div className="fixed inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-950/20 via-black to-cyan-950/20"></div>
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

      {/* Hero Section */}
      <div className="relative z-10">
        <div className="container mx-auto px-4 md:px-6 py-4">

          <Navbar />

          {/* Completely Redesigned Hero Content */}
          <div className="relative">
            {/* Floating decorative elements */}
            <div className="absolute -top-20 md:-top-40 -left-20 md:-left-40 w-40 md:w-80 h-40 md:h-80 bg-gradient-to-br from-blue-500/10 to-transparent rounded-full blur-3xl animate-float" />
            <div className="absolute -bottom-20 md:-bottom-40 -right-20 md:-right-40 w-48 md:w-96 h-48 md:h-96 bg-gradient-to-bl from-cyan-500/10 to-transparent rounded-full blur-3xl animate-float-slow" />

            <div className="text-center max-w-7xl mx-auto relative">
              {/* Animated tag line */}
              <div className="mb-6 md:mb-8 animate-fade-in-up opacity-0 animation-delay-200">
                <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 backdrop-blur-sm border border-blue-500/20 rounded-full px-4 md:px-6 py-2 md:py-3 hover:border-blue-500/40 transition-all duration-500">
                  <span className="relative inline-block">
                  <span className="absolute inset-0 w-4 h-4 bg-gradient-to-r from-blue-400 to-cyan-400 rounded-full animate-pulse-glow">
                  </span>
                    <span>
                        <Music className=" w-4 h-4 opacity-100 animate-pulse" />
                    </span>
                  </span>
                  <span className="text-blue-300 text-xs md:text-sm font-medium">Montpellier 34</span>
                </div>
              </div>

              {/* Main heading with animation */}
              <div className="mb-8 md:mb-12 animate-fade-in-up opacity-0 animation-delay-400">
                <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-9xl font-black mb-4 md:mb-6 leading-none tracking-tight relative">
                  <span className="relative inline-block">
                    <span className="absolute inset-0 bg-gradient-to-r from-blue-600 via-cyan-600 to-sky-600 blur-2xl md:blur-3xl opacity-40 animate-pulse"></span>
                    <span className="relative bg-gradient-to-r from-white via-blue-100 to-white bg-clip-text text-transparent bg-300% animate-gradient">
                      Domaine Sonore
                    </span>
                  </span>
                </h1>

                {/* Animated divider */}
                <div className="flex items-center justify-center mb-6 md:mb-8">
                  <div className="h-px bg-gradient-to-r from-transparent via-blue-500 to-transparent w-20 md:w-40 animate-expand"></div>
                  <div className="mx-4 md:mx-6">
                    <span className="relative inline-block">
                    <span className="absolute inset-0">

                    <Star className="w-6 h-6 text-blue-400 animate-pulse" color={"from-blue-400 to-cyan-400"} />
                    </span>
                    <Star className="w-6 h-6 text-blue-400 blur-md" color={"from-blue-400 to-cyan-400"} />
                    </span>
                    {/* <div className="w-5 h-5 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full animate-pulse-glow flex flex-1 items-center justify-center"><Music className=" w-4 h-4" /></div> */}
                  </div>
                  <div className="h-px bg-gradient-to-l from-transparent via-blue-500 to-transparent w-20 md:w-40 animate-expand"></div>
                </div>

                <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-5xl font-light text-gray-200 mb-4 md:mb-6 leading-relaxed px-4 md:px-0">
                  Un seul but : <span className="font-semibold bg-gradient-to-r from-blue-300 to-cyan-300 bg-clip-text text-transparent animate-expand">vous faire Groover!</span><br className="hidden md:block" />
                  <span className="md:hidden"> </span>
                </h2>
              </div>

              {/* Enhanced description */}
              <div className="max-w-4xl mx-auto mb-8 md:mb-12 animate-fade-in-up opacity-0 animation-delay-600 px-4 md:px-0">
                <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-gray-400 leading-relaxed">
                  Domaine Sonore est un collectif de DJs montpelliérains passionnés par la musique électronique et Groovy.
                  Nous avons à coeur de vous partager notre amour pour le groove lors de soirées mémorables.
                </p>
              </div>

              {/* Enhanced CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 md:gap-8 justify-center mb-12 md:mb-16 animate-fade-in-up opacity-0 animation-delay-800 px-4 md:px-0">
                <Button
                    className="relative group bg-gradient-to-r from-blue-600 via-cyan-600 to-sky-600 hover:from-blue-700 hover:via-cyan-700 hover:to-sky-700 text-white border-0 px-8 md:px-12 py-5 md:py-7 text-lg md:text-xl font-semibold overflow-hidden shadow-2xl shadow-blue-500/30 rounded-2xl transform transition-all duration-300 hover:scale-105 hover:shadow-blue-500/50 w-full sm:w-auto"
                    onClick={() => window.open("https://www.instagram.com/gridexx_/", "_blank", "noopener,noreferrer")}
                >
                    <span className="absolute inset-0 bg-gradient-to-r from-blue-600 via-cyan-600 to-sky-600 opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-500"></span>
                    <span className="relative z-10 flex items-center justify-center gap-3">
                        Découvrir
                        <ArrowRight className="w-5 md:w-6 h-5 md:h-6 group-hover:translate-x-2 transition-transform duration-300" />
                    </span>
                </Button>
                {/* <Button
                  variant="outline"
                  className="relative group border-2 border-blue-500/50 text-blue-300 hover:text-white hover:border-blue-400 px-8 md:px-12 py-5 md:py-7 text-lg md:text-xl backdrop-blur-sm transition-all duration-300 rounded-2xl overflow-hidden transform hover:scale-105 w-full sm:w-auto"
                  onClick={() => setShowWhitepaper(true)}
                >
                  <span className="absolute inset-0 bg-gradient-to-r from-blue-600/10 via-cyan-600/10 to-sky-600/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></span>
                  <span className="relative z-10 flex items-center justify-center gap-3">
                    <FileText className="w-5 md:w-6 h-5 md:h-6" />
                    Whitepaper
                  </span>
                </Button> */}
              </div>

              {/* Completely redesigned metrics with hover effects */}
              <div className="grid grid-cols-3 md:grid-cols-3 gap-4 md:gap-6 max-w-2xl mx-auto animate-fade-in-up opacity-0 animation-delay-1000 px-4 md:px-0">
                <div className="group cursor-pointer">
                  <div className="relative bg-gradient-to-br from-blue-500/10 to-cyan-500/10 backdrop-blur-md border border-blue-500/20 rounded-2xl md:rounded-3xl p-6 md:p-8 hover:border-blue-500/40 transition-all duration-500 transform hover:scale-105 hover:-translate-y-2">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-transparent rounded-2xl md:rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    <div className="relative z-10 flex flex-col items-center">
                      <div className="mb-3">
                        <Headphones className="w-8 md:w-10 h-8 md:h-10 text-blue-400" />
                      </div>
                      <div className="text-3xl md:text-4xl lg:text-5xl font-black bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent mb-2 md:mb-3">
                        3
                      </div>
                      <div className="text-gray-400 text-xs md:text-sm uppercase tracking-wider font-semibold">DJs</div>
                    </div>
                  </div>
                </div>
                <div className="group cursor-pointer">
                  <div className="relative bg-gradient-to-br from-cyan-500/10 to-sky-500/10 backdrop-blur-md border border-blue-500/20 rounded-2xl md:rounded-3xl p-6 md:p-8 hover:border-blue-500/40 transition-all duration-500 transform hover:scale-105 hover:-translate-y-2">
                    <div className="absolute inset-0 bg-gradient-to-br from-cyan-600/20 to-transparent rounded-2xl md:rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    <div className="relative z-10 flex flex-col items-center">
                      <div className="mb-3">
                        <Spotlight className="w-8 md:w-10 h-8 md:h-10 text-cyan-400" />
                      </div>
                      <div className="text-3xl md:text-4xl lg:text-5xl font-black bg-gradient-to-r from-cyan-400 to-sky-400 bg-clip-text text-transparent mb-2 md:mb-3">
                        {totalEvents}
                      </div>
                      <div className="text-gray-400 text-xs md:text-sm uppercase tracking-wider font-semibold">soirées</div>
                    </div>
                  </div>
                </div>
                <div className="group cursor-pointer">
                  <div className="relative bg-gradient-to-br from-sky-500/10 to-teal-500/10 backdrop-blur-md border border-sky-500/20 rounded-2xl md:rounded-3xl p-6 md:p-8 hover:border-sky-500/40 transition-all duration-500 transform hover:scale-105 hover:-translate-y-2">
                    <div className="absolute inset-0 bg-gradient-to-br from-sky-600/20 to-transparent rounded-2xl md:rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    <div className="relative z-10 flex flex-col items-center">
                      <div className="mb-3">
                        <Users className="w-8 md:w-10 h-8 md:h-10 text-sky-400" />
                      </div>
                      <div className="text-3xl md:text-4xl lg:text-5xl font-black bg-gradient-to-r from-sky-400 to-teal-400 bg-clip-text text-transparent mb-2 md:mb-3">
                        1
                      </div>
                      <div className="text-gray-400 text-xs md:text-sm uppercase tracking-wider font-semibold">Collectif</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Upcoming Events Section */}
      <div className="relative py-16 md:py-24 bg-gradient-to-b from-transparent to-black/70">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-12 md:mb-16">
            <div className="inline-flex items-center space-x-3 bg-gradient-to-r from-cyan-500/10 to-sky-500/10 backdrop-blur-sm border border-cyan-500/20 rounded-full px-6 py-3 mb-6 hover:border-cyan-500/40 transition-all duration-500">
              <Calendar className="w-5 h-5 text-cyan-400" />
              <span className="text-cyan-300 text-sm font-medium">
                {upcomingEvents.length} événement{upcomingEvents.length !== 1 ? 's' : ''} à venir
              </span>
            </div>
            
            <h2 className="text-3xl md:text-5xl lg:text-6xl font-bold mb-6 md:mb-8 bg-gradient-to-r from-white via-cyan-100 to-sky-200 bg-clip-text text-transparent">
              Prochains événements
            </h2>
            <p className="sm:text-lg md:text-xl lg:text-2xl text-gray-400 max-w-3xl mx-auto leading-relaxed">
              Découvrez nos prochaines soirées et réservez votre place pour une expérience musicale inoubliable
            </p>
          </div>

          <div className="max-w-5xl mx-auto">
            {eventsLoading ? (
              <div className="flex justify-center py-12">
                <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin"></div>
              </div>
            ) : upcomingEvents.length > 0 ? (
              <div className="grid gap-6 md:gap-8">
                {upcomingEvents.map((event, index) => {
                  const colors = [
                    { 
                      gradient: 'from-cyan-500/5 via-transparent to-transparent',
                      border: 'border-cyan-500/20 hover:border-cyan-400/60',
                      shadow: 'shadow-cyan-500/30 hover:shadow-cyan-500/40',
                      accent: 'text-cyan-400',
                      topBar: 'from-cyan-500 via-blue-500 to-transparent',
                      imageBg: 'from-cyan-500 via-blue-600 to-sky-600'
                    },
                    { 
                      gradient: 'from-blue-500/5 via-transparent to-transparent',
                      border: 'border-blue-500/20 hover:border-blue-400/60',
                      shadow: 'shadow-blue-500/30 hover:shadow-blue-500/40',
                      accent: 'text-blue-400',
                      topBar: 'from-blue-500 via-sky-500 to-transparent',
                      imageBg: 'from-blue-500 via-sky-600 to-teal-600'
                    },
                    { 
                      gradient: 'from-sky-500/5 via-transparent to-transparent',
                      border: 'border-sky-500/20 hover:border-sky-400/60',
                      shadow: 'shadow-sky-500/30 hover:shadow-sky-500/40',
                      accent: 'text-sky-400',
                      topBar: 'from-sky-500 via-teal-500 to-transparent',
                      imageBg: 'from-sky-500 via-teal-600 to-emerald-600'
                    }
                  ];
                  const colorScheme = colors[index % colors.length];
                  
                  return (
                    <Link key={event.id} href={`/events/${event.id}`}>
                      <Card className={`group relative bg-black/40 backdrop-blur-2xl p-6 md:p-8 transition-all duration-700 hover:shadow-2xl hover:-translate-y-3 overflow-hidden rounded-2xl ${colorScheme.border} ${colorScheme.shadow}`}>
                        {/* Background gradient effect */}
                        <div className={`absolute inset-0 bg-gradient-to-br ${colorScheme.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-700`} />
                        
                        {/* Top colored bar */}
                        <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${colorScheme.topBar} opacity-0 group-hover:opacity-100 transition-all duration-700`} />
                        
                        <div className="relative z-10">
                          <div className="flex flex-col lg:flex-row lg:items-center gap-6">
                            {/* Event Image with DJ card style */}
                            <div className={`relative w-full lg:w-48 h-48 lg:h-36 bg-gradient-to-br ${colorScheme.imageBg} rounded-2xl flex items-center justify-center shadow-2xl ${colorScheme.shadow.replace('hover:', '')} group-hover:${colorScheme.shadow.split('hover:')[1]} transition-all duration-700 group-hover:scale-110 group-hover:rotate-1 overflow-hidden`}>
                              <Image
                                src={event.imageUrl}
                                alt={event.title}
                                fill
                                className="object-cover rounded-2xl"
                              />
                              {isNewEvent(event.createdAt) && (
                                <Badge className="absolute top-3 right-3 bg-gradient-to-r border-none from-purple-500 to-fuchsia-800 text-white text-xs px-2 py-1 shadow-lg">
                                  <span className="absolute inset-0 bg-gradient-to-r from-blue-600 via-cyan-600 to-sky-600 opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-500"></span>
                                  <span className="relative z-10 flex items-center justify-center">
                                  Nouveau
                                  </span>
                                </Badge>
                              )}
                            </div>

                            {/* Event Info */}
                            <div className="flex-1 min-w-0">
                              <h3 className={`text-2xl lg:text-3xl font-bold mb-4 text-white transition-colors duration-500 ${colorScheme.accent.replace('text-', 'group-hover:text-')}`}>
                                {event.title}
                              </h3>
                              <p className="text-gray-400 leading-relaxed text-base lg:text-lg mb-6 group-hover:text-gray-300 transition-colors duration-500">
                                {event.description}
                              </p>
                              
                              <div className="flex flex-wrap gap-6 text-sm mb-6">
                                <div className="flex items-center gap-2">
                                  <Calendar className={`w-5 h-5 ${colorScheme.accent}`} />
                                  <span className="text-gray-300 font-medium">{formatEventDate(event.startDate)}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <MapPin className={`w-5 h-5 ${colorScheme.accent}`} />
                                  <span className="text-gray-300 font-medium truncate">{event.location}</span>
                                </div>
                              </div>

                              {/* Tags */}
                              <div className="flex flex-wrap gap-2">
                                {event.tags.slice(0, 4).map((tag, tagIndex) => (
                                  <Badge
                                    key={tagIndex}
                                    className={`${colorScheme.accent.replace('text-', 'bg-')}/20 ${colorScheme.accent} border ${colorScheme.accent.replace('text-', 'border-')}/30 text-xs px-3 py-1 hover:${colorScheme.accent.replace('text-', 'bg-')}/30 transition-colors`}
                                  >
                                    {tag}
                                  </Badge>
                                ))}
                              </div>
                            </div>

                            {/* Arrow Icon */}
                            <div className="hidden lg:block">
                              <ArrowRight className={`w-8 h-8 text-gray-400 transition-all duration-300 ${colorScheme.accent.replace('text-', 'group-hover:text-')} group-hover:translate-x-2`} />
                            </div>
                          </div>
                        </div>
                      </Card>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <Calendar className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <p className="text-xl text-gray-400">Aucun événement à venir pour le moment</p>
                <p className="text-gray-500 mt-2">Restez connectés pour nos prochaines annonces !</p>
              </div>
            )}

            {upcomingEvents.length > 0 && (
              <div className="text-center mt-8">
                <Link href="/events">
                  <Button className="bg-gradient-to-r from-cyan-600 to-sky-600 hover:from-cyan-700 hover:to-sky-700 text-white px-8 py-3 text-lg font-semibold rounded-xl transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-cyan-500/30">
                    Voir tous les événements
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>



      {/* Enhanced Features Section with better animations */}
      <div className="relative py-16 md:py-32 bg-gradient-to-b from-black/70 via-blue-950/10 to-purple-950/70">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-12 md:mb-20">
            <h2 className="text-3xl md:text-5xl lg:text-6xl font-bold mb-6 md:mb-8 bg-gradient-to-r from-white via-blue-100 to-cyan-200 bg-clip-text text-transparent">
              Nos DJs résidents
            </h2>
            <p className="text-lg md:text-2xl text-gray-400 max-w-3xl mx-auto leading-relaxed px-4 md:px-0">
              Voici les DJs qui font vibrer nos soirées avec leurs sélections musicales uniques et groovy.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 md:gap-10 max-w-7xl mx-auto">
            <Card className="group relative bg-black/40 border-blue-500/20 backdrop-blur-2xl p-8 md:p-10 hover:border-blue-400/60 transition-all duration-700 hover:shadow-2xl hover:shadow-blue-500/30 hover:-translate-y-3 overflow-hidden rounded-2xl md:rounded-3xl">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-cyan-500 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-700" />
              <div className="relative z-10">
                <div className="w-16 md:w-60 h-16 md:h-60 bg-gradient-to-br from-blue-500 via-cyan-600 to-sky-600 rounded-2xl md:rounded-3xl mb-6 md:mb-8 flex items-center justify-center shadow-2xl shadow-blue-500/40 group-hover:shadow-blue-500/60 transition-all duration-700 group-hover:scale-110 group-hover:rotate-3">
                  {/* <div className="w-8 md:w-10 h-8 md:h-10 bg-white rounded-xl" /> */}
                  <Image src={'https://i1.sndcdn.com/avatars-X8st97DoMKY3UHhC-hMJwog-t1080x1080.jpg'} className={'rounded-lg'} alt={'GridexX'} width={200} height={50}/>
                </div>
                <h3 className="text-2xl md:text-3xl font-bold mb-4 md:mb-6 text-white group-hover:text-blue-200 transition-colors duration-500">GridexX</h3>
                <p className="text-gray-400 leading-relaxed text-base md:text-lg group-hover:text-gray-300 transition-colors duration-500">
                  Passionné par la Bass Music depuis 10
                    ans, Gridex a des influences qui
                    prennent également racine dans la Disco
                    House et le Break'N'Beat. Grand fan de la
                    culture japonaise et de l'océan, il
                    mélange savamment les genres et les
                    sonorités dans ses sets groovy et
                    énergiques. Ce DJ fera vibrer le
                    dancefloor avec son énergie.
                </p>
                <div className="flex justify-center mt-2 gap-8">
                <Instagram className="h-6 sm:h-12 text-pink-500 mt-4 hover:text-pink-400 cursor-pointer" onClick={() => window.open("https://www.instagram.com/gridexx_/", "_blank", "noopener,noreferrer")} />
                <HeadphonesIcon className="h-6 sm:h-12 text-orange-500 mt-4 hover:text-orange-400 cursor-pointer" onClick={() => window.open("https://soundcloud.com/gridexx", "_blank", "noopener,noreferrer")} />
                </div>
              </div>
            </Card>

            <Card className="group relative bg-black/40 border-cyan-500/20 backdrop-blur-2xl p-8 md:p-10 hover:border-cyan-400/60 transition-all duration-700 hover:shadow-2xl hover:shadow-cyan-500/30 hover:-translate-y-3 overflow-hidden rounded-2xl md:rounded-3xl">
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500 via-sky-500 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-700" />
              <div className="relative z-10">
                <div className="w-16 md:w-60 h-16 md:h-60 bg-gradient-to-br from-cyan-500 via-sky-600 to-teal-600 rounded-2xl md:rounded-3xl mb-6 md:mb-8 flex items-center justify-center shadow-2xl shadow-cyan-500/40 group-hover:shadow-cyan-500/60 transition-all duration-700 group-hover:scale-110 group-hover:rotate-3">
                  {/* <div className="w-8 md:w-10 h-8 md:h-10 bg-white rounded-full" /> */}
                  <Image src={'https://i1.sndcdn.com/avatars-Ggei4tXJkzahAzBs-HqLTiw-t500x500.jpg'} className={'rounded-lg'} alt={'GridexX'} width={200} height={50}/>
                </div>
                <h3 className="text-2xl md:text-3xl font-bold mb-4 md:mb-6 text-white group-hover:text-cyan-200 transition-colors duration-500">Djynn</h3>
                <p className="text-gray-400 leading-relaxed text-base md:text-lg group-hover:text-gray-300 transition-colors duration-500">
                  Bercé depuis l’enfance par la musique, DJYNN
                    transforme chaque scène en un voyage sonore,
                    le tout avec une influence de la house de
                    Détroit et Chicago. Sa musique fusionne house, deep et
                    progressive, mêlant assonance groovy et beats
                    planants pour enflammer chaque scène.
                </p>
                <div className="flex justify-center mt-2 gap-8">
                <Instagram className="h-6 sm:h-12 text-pink-500 mt-4 hover:text-pink-400 cursor-pointer" onClick={() => window.open("https://www.instagram.com/djynn__/", "_blank", "noopener,noreferrer")} />
                <HeadphonesIcon className="h-6 sm:h-12 text-orange-500 mt-4 hover:text-orange-400 cursor-pointer" onClick={() => window.open("https://soundcloud.com/karl-gaucher", "_blank", "noopener,noreferrer")} />
                </div>
              </div>
            </Card>

            <Card className="group relative bg-black/40 border-sky-500/20 backdrop-blur-2xl p-8 md:p-10 hover:border-sky-400/60 transition-all duration-700 hover:shadow-2xl hover:shadow-sky-500/30 hover:-translate-y-3 overflow-hidden rounded-2xl md:rounded-3xl">
              <div className="absolute inset-0 bg-gradient-to-br from-sky-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-sky-500 via-teal-500 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-700" />
              <div className="relative z-10">
                <div className="w-16 md:w-60 h-16 md:h-60 bg-gradient-to-br from-sky-500 via-teal-600 to-emerald-600 rounded-2xl md:rounded-3xl mb-6 md:mb-8 flex items-center justify-center shadow-2xl shadow-sky-500/40 group-hover:shadow-sky-500/60 transition-all duration-700 group-hover:scale-110 group-hover:rotate-3">
                  {/* <div className="w-8 md:w-10 h-8 md:h-10 bg-white rounded-xl transform rotate-45" /> */}
                  <Image src={'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRsrs7gd6VH4DxREbVYLzMmO6t8-mHvHgnrGQ&s'} className={'rounded-lg'} alt={'GridexX'} width={200} height={50}/>
                </div>
                <h3 className="text-2xl md:text-3xl font-bold mb-4 md:mb-6 text-white group-hover:text-sky-200 transition-colors duration-500">DMO</h3>
                <p className="text-gray-400 leading-relaxed text-base md:text-lg group-hover:text-gray-300 transition-colors duration-500">
                  DMO est un artiste strasbourgeois. Il s'inspire de la Pop et de l'ElectroHouse pour créer des sets uniques et groovy !

                </p>
                <div className="flex justify-center mt-2 gap-8">
                <Instagram className="h-6 sm:h-12 text-pink-500 mt-4 hover:text-pink-400 cursor-pointer" onClick={() => window.open("https://www.instagram.com/_djal_m/", "_blank", "noopener,noreferrer")} />
                <HeadphonesIcon className="h-6 sm:h-12 text-orange-500 mt-4 hover:text-orange-400 cursor-pointer" onClick={() => window.open("https://soundcloud.com/karl-gaucher", "_blank", "noopener,noreferrer")} />
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
      <Newsletter />

      {/* Enhanced Technical Specs Section */}
       {/*<div className="relative py-16 md:py-32 bg-gradient-to-b from-black via-blue-950/20 to-black">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-12 md:mb-20">
            <h2 className="text-3xl md:text-5xl lg:text-6xl font-bold mb-6 md:mb-8 bg-gradient-to-r from-white via-cyan-100 to-sky-200 bg-clip-text text-transparent">
              Network Architecture
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-8 md:gap-16 max-w-7xl mx-auto">
            <div className="space-y-8 md:space-y-10">
              <div className="flex items-start space-x-4 md:space-x-6 group transform hover:translate-x-2 transition-transform duration-300">
                <div className="w-14 md:w-16 h-14 md:h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl md:rounded-2xl flex items-center justify-center flex-shrink-0 shadow-xl shadow-blue-500/30 group-hover:shadow-blue-500/50 transition-all duration-300">
                  <span className="text-white font-bold text-lg md:text-xl">66</span>
                </div>
                <div>
                  <h3 className="text-xl md:text-2xl font-semibold text-white mb-2 md:mb-3 group-hover:text-blue-200 transition-colors">Alpha Bandwidth Rights</h3>
                  <p className="text-gray-400 text-base md:text-lg leading-relaxed group-hover:text-gray-300 transition-colors">Subnet 66 validators hold alpha bandwidth rights to determine which Bittensor subnets receive liquidity allocation from competing miners.</p>
                </div>
              </div>

              <div className="flex items-start space-x-4 md:space-x-6 group transform hover:translate-x-2 transition-transform duration-300">
                <div className="w-14 md:w-16 h-14 md:h-16 bg-gradient-to-br from-cyan-500 to-sky-500 rounded-xl md:rounded-2xl flex items-center justify-center flex-shrink-0 shadow-xl shadow-cyan-500/30 group-hover:shadow-cyan-500/50 transition-all duration-300">
                  <span className="text-white font-bold text-base md:text-lg">AI</span>
                </div>
                <div>
                  <h3 className="text-xl md:text-2xl font-semibold text-white mb-2 md:mb-3 group-hover:text-cyan-200 transition-colors">Miner Competition</h3>
                  <p className="text-gray-400 text-base md:text-lg leading-relaxed group-hover:text-gray-300 transition-colors">Miners compete to provide liquidity to alpha-selected subnets. Weights are distributed based on liquidity depth and efficiency achieved.</p>
                </div>
              </div>

              <div className="flex items-start space-x-4 md:space-x-6 group transform hover:translate-x-2 transition-transform duration-300">
                <div className="w-14 md:w-16 h-14 md:h-16 bg-gradient-to-br from-sky-500 to-teal-500 rounded-xl md:rounded-2xl flex items-center justify-center flex-shrink-0 shadow-xl shadow-sky-500/30 group-hover:shadow-sky-500/50 transition-all duration-300">
                  <span className="text-white font-bold text-xl md:text-2xl">⚡</span>
                </div>
                <div>
                  <h3 className="text-xl md:text-2xl font-semibold text-white mb-2 md:mb-3 group-hover:text-sky-200 transition-colors">Weight Distribution</h3>
                  <p className="text-gray-400 text-base md:text-lg leading-relaxed group-hover:text-gray-300 transition-colors">Real-time weight updates reward miners proportionally to their liquidity provision performance on targeted subnets.</p>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-cyan-500/10 rounded-2xl md:rounded-3xl blur-2xl" />
              <Card className="relative bg-black/60 border-blue-500/30 backdrop-blur-2xl p-8 md:p-10 shadow-2xl shadow-blue-500/20 rounded-2xl md:rounded-3xl hover:border-blue-500/50 transition-all duration-500">
                <h3 className="text-2xl md:text-3xl font-bold text-white mb-6 md:mb-8">Liquidity Statistics</h3>
                <div className="space-y-4 md:space-y-6">
                  <div className="flex justify-between items-center py-3 md:py-4 border-b border-blue-500/20 hover:border-blue-500/40 transition-colors">
                    <span className="text-gray-400 text-base md:text-lg">Active Subnet Pools</span>
                    <span className="text-blue-300 font-bold text-lg md:text-xl">12 Subnets</span>
                  </div>
                  <div className="flex justify-between items-center py-3 md:py-4 border-b border-blue-500/20 hover:border-blue-500/40 transition-colors">
                    <span className="text-gray-400 text-base md:text-lg">Total Liquidity Provided</span>
                    <span className="text-emerald-400 font-bold text-lg md:text-xl">$42M TAO</span>
                  </div>
                  <div className="flex justify-between items-center py-3 md:py-4 border-b border-blue-500/20 hover:border-blue-500/40 transition-colors">
                    <span className="text-gray-400 text-base md:text-lg">Active Miners</span>
                    <span className="text-cyan-400 font-bold text-lg md:text-xl">256</span>
                  </div>
                  <div className="flex justify-between items-center py-3 md:py-4 border-b border-blue-500/20 hover:border-blue-500/40 transition-colors">
                    <span className="text-gray-400 text-base md:text-lg">Average APY</span>
                    <span className="text-sky-400 font-bold text-lg md:text-xl">18.5%</span>
                  </div>
                  <div className="flex justify-between items-center py-3 md:py-4 hover:bg-blue-500/5 transition-colors rounded-lg p-2">
                    <span className="text-gray-400 text-base md:text-lg">Alpha Bandwidth Holders</span>
                    <span className="text-teal-400 font-bold text-lg md:text-xl">64</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div> 
      </div>*/}

      {/* Enhanced Footer */}


      {/* Whitepaper Modal */}
      {/* <Whitepaper isOpen={showWhitepaper} onClose={() => setShowWhitepaper(false)} /> */}

      {/* Dashboard Modal */}
      {/* <Dashboard isOpen={showDashboard} onClose={() => setShowDashboard(false)} /> */}
    </>
  );
}
