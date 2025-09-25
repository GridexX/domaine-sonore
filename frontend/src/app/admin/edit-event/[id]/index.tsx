"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Calendar, 
  MapPin, 
  Upload, 
  X, 
  ImageIcon, 
  AlertCircle, 
  CheckCircle, 
  ArrowLeft,
  Plus,
  Trash2
} from "lucide-react";
import Navbar from "@/components/ui/navbar";
import { useFirstLoad } from "@/hooks/useFirstLoad";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import api from "@/api/api";
import { useAuth } from "@/hooks/useAuth";

interface EventFormData {
  title: string;
  description: string;
  content: string;
  location: string;
  startDate: string;
  endDate: string;
  tags: string[];
  imageFile: File | null;
  imagePreview: string;
}

interface Event {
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
}

export type ParamsProps = {
    id: string;
};

export default function EditEventPage(params: ParamsProps) {
  const {id} = useParams();
  const eventId = id as string;
  
  const { isAuthenticated } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [newTag, setNewTag] = useState("");
  const [eventLoading, setEventLoading] = useState(true);
  const { isFirstLoad } = useFirstLoad();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();


  const [formData, setFormData] = useState<EventFormData>({
    title: "",
    description: "",
    content: "",
    location: "",
    startDate: "",
    endDate: "",
    tags: [],
    imageFile: null,
    imagePreview: ""
  });
  

  const fetchEvent = useCallback( async () => {
    try {
      setEventLoading(true);
      const response = await api.get(`/events/${eventId}`);
      const event: Event = response.data;
      
      // Format dates for datetime-local input
      const formatDateForInput = (dateString: string) => {
        const date = new Date(dateString);
        return date.toISOString().slice(0, 16); // Remove seconds and timezone
      };

      setFormData({
        title: event.title,
        description: event.description,
        content: event.content,
        location: event.location,
        startDate: formatDateForInput(event.startDate),
        endDate: formatDateForInput(event.endDate),
        tags: event.tags,
        imageFile: null,
        imagePreview: event.imageUrl
      });
    } catch (err) {
      setError("Erreur lors du chargement de l'événement");
      console.error("Error fetching event:", err);
    } finally {
      setEventLoading(false);
    }
  }, [eventId]);

    // On component mount, fetch event data
  console.log("Fetching event with ID:", eventId);
  useEffect(() => {
    fetchEvent();
  }, [fetchEvent]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    const imageFile = files.find(file => file.type.startsWith('image/'));
    
    if (imageFile) {
      handleImageFile(imageFile);
    }
  };

  const handleImageFile = (file: File) => {
    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      setError("L'image ne doit pas dépasser 5MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      setFormData(prev => ({
        ...prev,
        imageFile: file,
        imagePreview: e.target?.result as string
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleImageFile(file);
    }
  };

  const removeImage = () => {
    setFormData(prev => ({
      ...prev,
      imageFile: null,
      imagePreview: ""
    }));
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const addTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()]
      }));
      setNewTag("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const formDataToSend = new FormData();
      
      // Add text fields
      formDataToSend.append('title', formData.title);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('content', formData.content);
      formDataToSend.append('location', formData.location);
      formDataToSend.append('startDate', formData.startDate);
      formDataToSend.append('endDate', formData.endDate);
      formDataToSend.append('tags', JSON.stringify(formData.tags));
      
      // Add image file only if a new one was selected
      if (formData.imageFile) {
        formDataToSend.append('image', formData.imageFile);
      }

      // Add admin token
      const token = localStorage.getItem('admin-token');
      formDataToSend.append('token', token || '');

      // Add event ID for update
      formDataToSend.append('id', eventId);

      const response = await api({
        method: 'PUT',
        url: `/api/events/${eventId}`,
        data: formDataToSend,
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (response.status === 200) {
        setSuccess(true);
        setTimeout(() => {
          router.push('/events');
        }, 2000);
      } else {
        setError("Erreur lors de la mise à jour de l'événement");
      }
    } catch (err) {
      setError("Erreur de connexion");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isAuthenticated) {
    return <div>Redirection...</div>;
  }

  if (eventLoading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Chargement de l'événement...</p>
        </div>
      </div>
    );
  }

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
          <div className={`text-center mb-12 ${isFirstLoad ? 'animate-fade-in-up' : ''}`}>
            <div className="mb-6">
              <Button
                onClick={() => router.back()}
                variant="ghost"
                className="text-blue-300 hover:text-white mb-4"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Retour
              </Button>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black mb-6 leading-none tracking-tight">
              <span className="relative inline-block">
                <span className="absolute inset-0 bg-gradient-to-r from-blue-600 via-cyan-600 to-sky-600 blur-2xl opacity-40 animate-pulse"></span>
                <span className="relative bg-gradient-to-r from-white via-blue-100 to-white bg-clip-text text-transparent">
                  Modifier l'événement
                </span>
              </span>
            </h1>

            <p className="text-lg text-gray-400 max-w-2xl mx-auto leading-relaxed">
              Modifiez les détails de l'événement
            </p>
          </div>

          {/* Success Message */}
          {success && (
            <div className="max-w-2xl mx-auto mb-8">
              <div className="flex items-center space-x-3 bg-green-500/10 border border-green-500/20 rounded-xl p-4 text-green-400">
                <CheckCircle className="w-5 h-5" />
                <span>Événement modifié avec succès ! Redirection en cours...</span>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="max-w-2xl mx-auto mb-8">
              <div className="flex items-center space-x-3 bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-red-400">
                <AlertCircle className="w-5 h-5" />
                <span>{error}</span>
              </div>
            </div>
          )}

          {/* Form */}
          <div className={`max-w-2xl mx-auto ${isFirstLoad ? 'animate-fade-in-up opacity-0 animation-delay-400' : ''}`}>
            <Card className="bg-black/40 border-blue-500/20 backdrop-blur-2xl p-8 rounded-2xl">
              <form onSubmit={handleSubmit} className="space-y-6">
                
                {/* Image Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-3">
                    Image de l'événement
                  </label>
                  
                  {!formData.imagePreview ? (
                    <div
                      onDrop={handleImageDrop}
                      onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                      onDragLeave={() => setIsDragOver(false)}
                      onClick={() => fileInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-300 ${
                        isDragOver 
                          ? 'border-blue-400 bg-blue-500/10' 
                          : 'border-blue-500/30 hover:border-blue-400 hover:bg-blue-500/5'
                      }`}
                    >
                      <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-300 mb-2">
                        Glissez-déposez une image ou cliquez pour sélectionner
                      </p>
                      <p className="text-sm text-gray-500">
                        PNG, JPG jusqu'à 5MB
                      </p>
                    </div>
                  ) : (
                    <div className="relative rounded-xl overflow-hidden">
                      <Image
                        src={formData.imagePreview}
                        alt="Preview"
                        width={600}
                        height={300}
                        className="w-full h-48 object-cover"
                      />
                      <button
                        type="button"
                        onClick={removeImage}
                        className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-2 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                  
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageSelect}
                    className="hidden"
                  />
                </div>

                {/* Title */}
                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-gray-300 mb-2">
                    Titre de l'événement *
                  </label>
                  <input
                    id="title"
                    name="title"
                    type="text"
                    value={formData.title}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-blue-950/20 border border-blue-500/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20"
                    placeholder="Ex: Soirée Bass Music Experience"
                    required
                  />
                </div>

                {/* Description */}
                <div>
                  <label htmlFor="description" className="block text-sm font-medium text-gray-300 mb-2">
                    Description courte *
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-4 py-3 bg-blue-950/20 border border-blue-500/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 resize-none"
                    placeholder="Description courte pour la liste des événements..."
                    required
                  />
                </div>

                {/* Content */}
                <div>
                  <label htmlFor="content" className="block text-sm font-medium text-gray-300 mb-2">
                    Contenu détaillé *
                  </label>
                  <textarea
                    id="content"
                    name="content"
                    value={formData.content}
                    onChange={handleInputChange}
                    rows={4}
                    className="w-full px-4 py-3 bg-blue-950/20 border border-blue-500/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 resize-none"
                    placeholder="Description détaillée de l'événement..."
                    required
                  />
                </div>

                {/* Location */}
                <div>
                  <label htmlFor="location" className="block text-sm font-medium text-gray-300 mb-2">
                    Lieu *
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      id="location"
                      name="location"
                      type="text"
                      value={formData.location}
                      onChange={handleInputChange}
                      className="w-full pl-12 pr-4 py-3 bg-blue-950/20 border border-blue-500/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20"
                      placeholder="Ex: Le Rockstore, Montpellier"
                      required
                    />
                  </div>
                </div>

                {/* Dates */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="startDate" className="block text-sm font-medium text-gray-300 mb-2">
                      Date de début *
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        id="startDate"
                        name="startDate"
                        type="datetime-local"
                        value={formData.startDate}
                        onChange={handleInputChange}
                        className="w-full pl-12 pr-4 py-3 bg-blue-950/20 border border-blue-500/30 rounded-xl text-white focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="endDate" className="block text-sm font-medium text-gray-300 mb-2">
                      Date de fin *
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        id="endDate"
                        name="endDate"
                        type="datetime-local"
                        value={formData.endDate}
                        onChange={handleInputChange}
                        className="w-full pl-12 pr-4 py-3 bg-blue-950/20 border border-blue-500/30 rounded-xl text-white focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Tags */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Tags
                  </label>
                  
                  <div className="flex flex-wrap gap-2 mb-3">
                    {formData.tags.map((tag, index) => (
                      <Badge
                        key={index}
                        className="bg-blue-500/20 text-blue-300 border border-blue-500/30 px-3 py-1 rounded-full flex items-center space-x-2"
                      >
                        <span>{tag}</span>
                        <button
                          type="button"
                          onClick={() => removeTag(tag)}
                          className="text-blue-300 hover:text-white"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>

                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                      className="flex-1 px-4 py-2 bg-blue-950/20 border border-blue-500/30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-400"
                      placeholder="Ajouter un tag..."
                    />
                    <Button
                      type="button"
                      onClick={addTag}
                      className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* Submit Button */}
                <div className="pt-6">
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white py-4 rounded-xl font-semibold text-lg transition-all duration-300 hover:scale-105"
                  >
                    {isLoading ? (
                      <div className="flex items-center justify-center space-x-2">
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        <span>Modification en cours...</span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center space-x-2">
                        <span>Modifier l'événement</span>
                        <CheckCircle className="w-5 h-5" />
                      </div>
                    )}
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}