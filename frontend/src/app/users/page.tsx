"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Calendar, Link, Trash2, User, TrendingUp, TrendingDown, UserPlus, Users as UsersIcon, Activity } from "lucide-react";
import { Card } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import Navbar from "@/components/ui/navbar";
import { formatDate } from "@/lib/utils";
import api from "@/api/api";
import { useAuth } from "@/hooks/useAuth";
import { useFirstLoad } from "@/hooks/useFirstLoad";

type User = {
    id: string;
    email: string;
    createdAt: string;
    deletedAt: string;
};

function isDeleted(deletedAt: string) {
  return deletedAt !== "0001-01-01T00:00:00Z";
}

function getStats(users: any[]) {
  const now = new Date();
  const weekAgo = new Date(now);
  weekAgo.setDate(now.getDate() - 7);
  const twoWeeksAgo = new Date(now);
  twoWeeksAgo.setDate(now.getDate() - 14);
  
  const monthAgo = new Date(now);
  monthAgo.setMonth(now.getMonth() - 1);
  const twoMonthsAgo = new Date(now);
  twoMonthsAgo.setMonth(now.getMonth() - 2);
  
  const threeMonthsAgo = new Date(now);
  threeMonthsAgo.setMonth(now.getMonth() - 3);
  const sixMonthsAgo = new Date(now);
  sixMonthsAgo.setMonth(now.getMonth() - 6);

  // Current period counts
  const newWeek = users.filter(u => new Date(u.createdAt) > weekAgo).length;
  const newMonth = users.filter(u => new Date(u.createdAt) > monthAgo).length;
  const newThreeMonths = users.filter(u => new Date(u.createdAt) > threeMonthsAgo).length;

  // Previous period counts for comparison
  const previousWeek = users.filter(u => new Date(u.createdAt) > twoWeeksAgo && new Date(u.createdAt) <= weekAgo).length;
  const previousMonth = users.filter(u => new Date(u.createdAt) > twoMonthsAgo && new Date(u.createdAt) <= monthAgo).length;
  const previousThreeMonths = users.filter(u => new Date(u.createdAt) > sixMonthsAgo && new Date(u.createdAt) <= threeMonthsAgo).length;

  // Calculate growth percentages
  const weekGrowth = previousWeek === 0 ? (newWeek > 0 ? 100 : 0) : ((newWeek - previousWeek) / previousWeek) * 100;
  const monthGrowth = previousMonth === 0 ? (newMonth > 0 ? 100 : 0) : ((newMonth - previousMonth) / previousMonth) * 100;
  const threeMonthGrowth = previousThreeMonths === 0 ? (newThreeMonths > 0 ? 100 : 0) : ((newThreeMonths - previousThreeMonths) / previousThreeMonths) * 100;

  return { 
    newWeek, 
    newMonth, 
    newThreeMonths,
    weekGrowth: Math.round(weekGrowth * 10) / 10,
    monthGrowth: Math.round(monthGrowth * 10) / 10,
    threeMonthGrowth: Math.round(threeMonthGrowth * 10) / 10
  };
}

export default function UsersPage() {
    const {isAuthenticated, adminToken} = useAuth();
    const { isFirstLoad } = useFirstLoad();

    const [users, setUsers] = useState<User[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState<boolean>(true);

    const fetchUsers = useCallback(async (adminToken: string): Promise<{users: User[], error?: string}> => {
    // Replace with actual API call
    try {
        const response = await api.get('/api/users', {
        headers: {
            'Authorization': `Bearer ${adminToken}`
        },
        timeout: 5000
        });
        return { users: response.data };
    } catch (error) {
        console.error('Error fetching users:', error);
        return { users: [], error: 'Erreur lors de la requête pour récupérer les utilisateurs' };
    }
    }, [adminToken]);
  
  useEffect(() => {
    const loadUsers = async (token:string) => {
      setLoading(true);
      const result = await fetchUsers(token);
      if(result.error) {
        setError(result.error);
      } else {
        setUsers(result.users);
      }
      setLoading(false);
    };
    if(isAuthenticated && adminToken) {
      loadUsers(adminToken);
    }
  }, [fetchUsers, adminToken]);

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen bg-black text-white">
      <p className="text-gray-400 text-xl">Chargement des utilisateurs...</p>
    </div>;
  }

  if (error) {
    return <div className="flex items-center justify-center min-h-screen bg-black text-white">
      <p className="text-red-500 text-xl">{error}</p>
    </div>;
  }
  const stats = getStats(users);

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

        {/* Optimized starfield effect */}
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
          
          {/* Header Section */}
          <div className={`text-center mb-12 md:mb-16 ${isFirstLoad ? 'animate-fade-in-up' : ''}`}>
            <div className="mb-6 md:mb-8">
              <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 backdrop-blur-sm border border-blue-500/20 rounded-full px-4 md:px-6 py-2 md:py-3">
                <span className="relative inline-block">
                  <span className="absolute inset-0 w-4 h-4 bg-gradient-to-r from-blue-400 to-cyan-400 rounded-full animate-pulse-glow"></span>
                  <User className="w-4 h-4 opacity-100 animate-pulse" />
                </span>
                <span className="text-blue-300 text-xs md:text-sm font-medium">Gestion des utilisateurs</span>
              </div>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black mb-6 leading-none tracking-tight">
              <span className="relative inline-block">
                <span className="absolute inset-0 bg-gradient-to-r from-blue-600 via-cyan-600 to-sky-600 blur-2xl opacity-40 animate-pulse"></span>
                <span className="relative bg-gradient-to-r from-white via-blue-100 to-white bg-clip-text text-transparent bg-300% animate-gradient">
                  Liste des utilisateurs
                </span>
              </span>
            </h1>

            <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
              Gérez les abonnés à la newsletter et consultez les statistiques
            </p>
          </div>

          {/* Stats Cards */}
          <div className={`grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 max-w-4xl mx-auto ${isFirstLoad ? 'animate-fade-in-up opacity-0 animation-delay-400' : ''}`}>
            <Card className="group bg-black/40 border-cyan-500/30 backdrop-blur-2xl shadow-cyan-500/20 shadow-lg p-6 hover:border-cyan-400/60 transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-cyan-500/30 cursor-pointer">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <Activity className="w-6 h-6 text-white" />
                </div>
                <div className="flex items-center gap-1">
                  {stats.weekGrowth >= 0 ? (
                    <TrendingUp className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-red-400" />
                  )}
                  <span className={`text-sm font-semibold ${stats.weekGrowth >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    {stats.weekGrowth >= 0 ? '+' : ''}{stats.weekGrowth}%
                  </span>
                </div>
              </div>
              <div className="text-center">
                <span className="text-3xl font-bold text-cyan-300 mb-2 group-hover:text-cyan-200 transition-colors block">{stats.newWeek}</span>
                <span className="text-gray-300 group-hover:text-gray-200 transition-colors text-sm">Nouveaux cette semaine</span>
              </div>
            </Card>

            <Card className="group bg-black/40 border-blue-500/30 backdrop-blur-2xl shadow-blue-500/20 shadow-lg p-6 hover:border-blue-400/60 transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/30 cursor-pointer">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-sky-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <UserPlus className="w-6 h-6 text-white" />
                </div>
                <div className="flex items-center gap-1">
                  {stats.monthGrowth >= 0 ? (
                    <TrendingUp className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-red-400" />
                  )}
                  <span className={`text-sm font-semibold ${stats.monthGrowth >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    {stats.monthGrowth >= 0 ? '+' : ''}{stats.monthGrowth}%
                  </span>
                </div>
              </div>
              <div className="text-center">
                <span className="text-3xl font-bold text-blue-300 mb-2 group-hover:text-blue-200 transition-colors block">{stats.newMonth}</span>
                <span className="text-gray-300 group-hover:text-gray-200 transition-colors text-sm">Nouveaux ce mois</span>
              </div>
            </Card>

            <Card className="group bg-black/40 border-sky-500/30 backdrop-blur-2xl shadow-sky-500/20 shadow-lg p-6 hover:border-sky-400/60 transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-sky-500/30 cursor-pointer">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-sky-500 to-teal-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <UsersIcon className="w-6 h-6 text-white" />
                </div>
                <div className="flex items-center gap-1">
                  {stats.threeMonthGrowth >= 0 ? (
                    <TrendingUp className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-red-400" />
                  )}
                  <span className={`text-sm font-semibold ${stats.threeMonthGrowth >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    {stats.threeMonthGrowth >= 0 ? '+' : ''}{stats.threeMonthGrowth}%
                  </span>
                </div>
              </div>
              <div className="text-center">
                <span className="text-3xl font-bold text-sky-300 mb-2 group-hover:text-sky-200 transition-colors block">{stats.newThreeMonths}</span>
                <span className="text-gray-300 group-hover:text-gray-200 transition-colors text-sm">Nouveaux ces 3 derniers mois</span>
              </div>
            </Card>
          </div>
          
          {/* Users Table */}
          <div className={`max-w-6xl mx-auto ${isFirstLoad ? 'animate-fade-in-up opacity-0 animation-delay-600' : ''}`}>
            <Card className="bg-black/40 border-blue-500/20 backdrop-blur-2xl rounded-2xl shadow-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full text-left">
                  <thead>
                    <tr className="bg-gradient-to-r from-cyan-900/40 via-blue-900/30 to-sky-900/40">
                      <th className="py-4 px-6 font-semibold text-cyan-300">Email</th>
                      <th className="py-4 px-6 font-semibold text-blue-300">Création</th>
                      <th className="py-4 px-6 font-semibold text-sky-300">Statut</th>
                      <th className="py-4 px-6 font-semibold text-gray-300">ID</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user, index) => (
                      <tr key={user.id} 
                          className={`border-b border-cyan-900/10 hover:bg-gradient-to-r hover:from-cyan-500/5 hover:via-blue-500/5 hover:to-sky-500/5 transition-all duration-300 group ${
                            isFirstLoad ? 'animate-fade-in-up opacity-0' : ''
                          }`}
                          style={{
                            animationDelay: isFirstLoad ? `${800 + (index * 100)}ms` : '0ms'
                          }}>
                        <td className="py-4 px-6 text-cyan-200 font-medium group-hover:text-cyan-100 transition-colors">{user.email}</td>
                        <td className="py-4 px-6 text-blue-200 group-hover:text-blue-100 transition-colors">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-blue-400 group-hover:text-blue-300 transition-colors" />
                            {(() => {
                              const formatted = formatDate(user.createdAt);
                              return `${formatted.day}/${formatted.month} ${formatted.year} ${formatted.time}`;
                            })()}
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          {isDeleted(user.deletedAt) ? (
                            <Badge className="bg-red-500/20 text-red-400 border border-red-500/30 flex items-center gap-2 group-hover:bg-red-500/30 group-hover:border-red-400/50 transition-all duration-300">
                              <Trash2 className="w-4 h-4" /> Supprimé
                            </Badge>
                          ) : (
                            <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 group-hover:bg-emerald-500/30 group-hover:border-emerald-400/50 transition-all duration-300">Actif</Badge>
                          )}
                        </td>
                        <td className="py-4 px-6 text-gray-400 text-xs group-hover:text-gray-300 transition-colors font-mono">{user.id}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
