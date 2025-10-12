
import { Card } from "@/components/ui/card";
import { cn, formatDate } from "@/lib/utils";
import { ArrowRight, MapPin, Clock, Edit3 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export type Event = {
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

type EventCardProps = {
    event: Event;
    isAdmin?: boolean;
    index?: number;
}

export const EventCard = ({ event, index, isAdmin }: EventCardProps) => {
    const isPastEvent = new Date(event.endDate) < new Date();
    const startDate = formatDate(event.startDate);
                      
                      return (
                        <Card 
                          key={event.id} 
                          className={cn("group relative bg-black/40 border-blue-500/20 backdrop-blur-2xl overflow-hidden rounded-2xl transition-all duration-700 hover:shadow-2xl hover:-translate-y-3 animate-fade-in-up opacity-0",
                            isPastEvent ? "hover:border-gray-400/60 hover:shadow-gray-500/30" : "hover:border-blue-400/60 hover:shadow-blue-500/30",
                          )}
                          style={{ animationDelay: `${index??0 * 200}ms` }}
                        >
                          <Link href={`/events/${event.id}`} className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                          
                          {/* Event Image */}
                          <div className="relative h-48 md:h-64 overflow-hidden">
                            <img
                              src={event.imageUrl}
                              alt={event.title}
                              className={
                                cn(isPastEvent ? "grayscale-filter contrast-75" : "transition-transform duration-700 group-hover:scale-110", "w-full h-full object-cover")
                              }
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                            
                            {/* Admin Edit Icon */}
                            {isAdmin && (
                              <Link href={`/admin/edit-event/${event.id}`}>
                                <div className="absolute top-4 right-4 bg-black/60 hover:bg-black/80 backdrop-blur-sm rounded-full p-2 opacity-0 group-hover:opacity-100 transition-all duration-300 cursor-pointer hover:scale-110 z-10">
                                  <Edit3 className="w-4 h-4 text-white" />
                                </div>
                              </Link>
                            )}
                            
                            {/* Date Badge */}
                            <div className={cn("absolute top-4 left-4 backdrop-blur-md rounded-lg px-3 py-2 text-center",
                                isPastEvent ? "bg-gradient-to-t from-gray-600/90 to-dark-600/90" : "bg-gradient-to-r from-blue-600/90 to-cyan-600/90"
                            )}>
                              <div className="text-2xl font-bold text-white">{startDate.day}</div>
                              <div className="text-xs text-blue-100 uppercase">{startDate.month}</div>
                              {isPastEvent && <div className="text-xs text-gray-300">{startDate.year}</div>}
                            </div>
    
                            {/* Tags */}
                            <div className={`absolute top-4 ${isAdmin ? 'right-14' : 'right-4'} flex flex-wrap gap-2`}>
                              {event.tags.slice(0, 2).map(tag => (
                                <Badge 
                                  key={tag}
                                  className="bg-black/60 text-blue-300 border-blue-500/30 backdrop-blur-sm text-xs px-2 py-1"
                                >
                                  {tag}
                                </Badge>
                              ))}
                            </div>
                          </div>
    
                          {/* Event Content */}
                          <div className="p-6 md:p-8">
                            <h3 className="text-xl md:text-2xl font-bold text-white mb-3 group-hover:text-blue-200 transition-colors duration-500">
                              {event.title}
                            </h3>
                            
                            <p className="text-gray-400 text-sm md:text-base mb-4 leading-relaxed group-hover:text-gray-300 transition-colors duration-500">
                              {event.description}
                            </p>
    
                            {/* Event Details */}
                            <div className="space-y-3 mb-6">
                              <div className="flex items-center text-blue-300 text-sm">
                                <MapPin className="w-4 h-4 mr-2 flex-shrink-0" />
                                <span className="truncate">{event.location}</span>
                              </div>
                              
                              <div className="flex items-center text-blue-300 text-sm">
                                <Clock className="w-4 h-4 mr-2 flex-shrink-0" />
                                <span>{startDate.weekday} {startDate.time}</span>
                              </div>
                            </div>
    
                            {/* Action Button */}
                            {!isPastEvent && (
                              <Link href={`/events/${event.id}`} passHref>
                                <Button className="w-full bg-gradient-to-r from-blue-600 via-cyan-600 to-sky-600 hover:from-blue-700 hover:via-cyan-700 hover:to-sky-700 text-white border-0 py-3 text-sm font-semibold rounded-xl transform transition-all duration-300 hover:scale-105 group-hover:shadow-lg group-hover:shadow-blue-500/30">
                              <span className="flex items-center justify-center gap-2">
                                En savoir plus
                                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
                              </span>
                            </Button>
                            </Link>
                            )}
                          </div>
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
                        </Card>
                      );
}