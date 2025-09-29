import { AlertCircle, CheckCircle, Mail, MailWarning, User } from "lucide-react"
import { useCallback, useState } from "react";
import { Button } from "./button";
import api from "@/api/api";

export const Newsletter = () => {
    const emailRegex = /^(?!\.)(?!.*\.\.)([a-z0-9_'+\-\.]*)[a-z0-9_'+\-]@([a-z0-9][a-z0-9\-]*\.)+[a-z]{2,}$/i;
    const [email, setEmail] = useState("");
    const [newsletterStatus, setNewsletterStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
    const [errorSubscription, setErrorSubscription] = useState<undefined|string>();

    const checkMail = useCallback(() => {
      if(email.length < 9 || !email.includes("@") || !email.includes(".") ){
        return false
      }
      return true
    },[email])

    console.log("redender")

    const handleNewsletterSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!email.match(emailRegex)) {
          setErrorSubscription("Le format de l'email n'est pas bon !")
          return
        };
        
        setNewsletterStatus("loading");
        await api.post("/users", {email}, {
          timeout: 5000
        }).catch((error) => {
          const errorMessage = error.response?.data?.error ?? "Inscription échouée"
          setNewsletterStatus("error")
          setErrorSubscription(errorMessage)
          return error
        }).then((response) => {
          if(response.status === 201) {
            setNewsletterStatus("success")
          }
        })

    };

    return (
      <div className="relative py-16 md:py-24 bg-gradient-to-b from-purple-950/70 via-blue-950/10 to-black">
        <div className="container mx-auto px-4 md:px-6">
          <div className="max-w-2xl mx-auto text-center">
            <div className="mb-8">
              <div className="inline-flex items-center space-x-3 bg-gradient-to-r from-blue-500/10 to-purple-500/10 backdrop-blur-sm border border-blue-500/20 rounded-full px-6 py-3 mb-6 hover:border-blue-500/40 transition-all duration-500">
                <Mail className="w-5 h-5 text-blue-400" />
                <span className="text-blue-300 text-sm font-medium">Restez informé</span>
              </div>
              
              <h2 className="text-3xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-white via-blue-100 to-purple-200 bg-clip-text text-transparent">
                Newsletter
              </h2>
              <p className="text-lg text-gray-400 leading-relaxed">
                Soyez les premiers informés de nos prochains événements, exclusivités et surprises musicales
              </p>
            </div>

            <form onSubmit={handleNewsletterSubmit} className="relative">
              <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto ">
                <div className="flex flex-col items-start">

                  <div className="relative flex ">
                    <User  className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="votre@email.com"
                      className="w-full pl-10 pr-4 py-4 bg-black/60 border border-blue-500/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 transition-all duration-300"
                      required
                      />
                  </div>
                  { newsletterStatus === "loading" || (email.length > 8 && !checkMail()) && (
                      <div className="flex items-center justify-center space-x-2 mt-1 text-red-400">
                      <MailWarning className="w-5 h-5" />
                      <span><em>Le format n'est pas bon !</em></span>
                    </div>
                    )
                  }
                </div>
                <div className="sm:max-w-screen-lg flex flex-col sm:flex-row gap-4 md:gap-8 justify-center animate-fade-in-up opacity-0 animation-delay-800 px-4 md:px-0">

                <Button
                  type="submit"
                  disabled={newsletterStatus === "loading" || !checkMail()}
                  className="h-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-600 disabled:to-gray-700 text-white px-8 py-4 rounded-xl font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-blue-500/30 disabled:hover:scale-100 disabled:hover:shadow-none"
                  >
                  {newsletterStatus === "loading" ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    "S'abonner"
                  )}
                </Button>
                  </div>
              </div>

              {newsletterStatus === "success" && (
                <div className="flex items-center justify-center space-x-2 mt-4 text-emerald-400">
                  <CheckCircle className="w-5 h-5" />
                  <span>Merci ! Vous êtes maintenant abonné à notre newsletter.</span>
                </div>
              )}

              {newsletterStatus === "error" && (
                <div className="flex items-center justify-center space-x-2 mt-4 text-red-400">
                  <AlertCircle className="w-5 h-5" />
                  <span>Erreur lors de l'inscription: <em>{errorSubscription}</em></span>
                </div>
              )}
            </form>

            <p className="text-xs text-gray-500 mt-4">
              Pas de spam, promis ! Vous pouvez vous désabonner à tout moment.
            </p>
          </div>
        </div>
      </div>
    )
}