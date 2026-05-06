"use client";
import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/authStore";
import { getCurrentUser } from "@/app/auth/actions";

function PageLoader() {
  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-gradient-to-br from-sky-50 via-blue-50 to-white">
      
      {/* Wave Loader */}
      <div className="relative">
        <svg width="220" height="40" viewBox="0 0 220 40">
          <path
            d="M0,20 Q25,5 50,20 T100,20 T150,20 T200,20 T220,20"
            fill="none"
            stroke="#4A90D9"
            strokeWidth="2.5"
            strokeLinecap="round"
          >
            <animate
              attributeName="d"
              values="
                M0,20 Q25,5 50,20 T100,20 T150,20 T200,20 T220,20;
                M0,20 Q25,35 50,20 T100,20 T150,20 T200,20 T220,20;
                M0,20 Q25,5 50,20 T100,20 T150,20 T200,20 T220,20
              "
              dur="1s"
              repeatCount="indefinite"
            />
          </path>
          
          {/* Second wave for depth */}
          <path
            d="M0,25 Q25,10 50,25 T100,25 T150,25 T200,25 T220,25"
            fill="none"
            stroke="#FF6B6B"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.5"
          >
            <animate
              attributeName="d"
              values="
                M0,25 Q25,10 50,25 T100,25 T150,25 T200,25 T220,25;
                M0,25 Q25,40 50,25 T100,25 T150,25 T200,25 T220,25;
                M0,25 Q25,10 50,25 T100,25 T150,25 T200,25 T220,25
              "
              dur="1s"
              begin="0.2s"
              repeatCount="indefinite"
            />
          </path>
          
          {/* Moving dot */}
          <circle r="4" fill="#FFD700">
            <animateMotion
              dur="2s"
              repeatCount="indefinite"
              path="M0,20 Q25,5 50,20 T100,20 T150,20 T200,20 T220,20"
            />
            <animate attributeName="r" values="3;5;3" dur="0.5s" repeatCount="indefinite"/>
          </circle>
        </svg>
        
        {/* Loading dots */}
        <div className="flex justify-center gap-2 mt-6">
          {[0, 0.15, 0.3].map((delay, i) => (
            <div
              key={i}
              className="w-2 h-2 rounded-full bg-blue-400"
              style={{
                animation: `bounceLoader 0.8s ease-in-out infinite ${delay}s`
              }}
            />
          ))}
        </div>
      </div>

      {/* Loading text */}
      <div className="mt-4 text-blue-400 text-sm font-medium">
        Loading QuizMaster
      </div>

      <style>{`
        @keyframes bounceLoader {
          0%, 100% { 
            transform: translateY(0px);
            opacity: 0.3;
          }
          50% { 
            transform: translateY(-6px);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}
export default function AuthProvider({ children }) {
  const { setUser } = useAuthStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCurrentUser()
      .then((result) => {
        if (result.success && result.data) setUser(result.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;
  return children;
}
