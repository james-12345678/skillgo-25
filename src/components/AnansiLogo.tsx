import * as React from "react";
import { useNavigate } from "react-router-dom";

interface AnansiLogoProps {
  className?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
}

const AnansiLogo: React.FC<AnansiLogoProps> = ({
  className = "",
  size = "md"
}) => {
  const navigate = useNavigate();

  const handleLogoClick = () => {
    navigate("/");
  };

  const sizeClasses = {
    xs: "h-5 w-5 sm:h-6 sm:w-6",
    sm: "h-8 w-8 sm:h-10 sm:w-10",
    md: "h-10 w-10 sm:h-12 sm:w-12 lg:h-16 lg:w-16",
    lg: "h-16 w-16 sm:h-20 sm:w-20 lg:h-24 lg:w-24 xl:h-28 xl:w-28",
    xl: "h-24 w-24 sm:h-32 sm:w-32 lg:h-40 lg:w-40 xl:h-48 xl:w-48"
  };

  const textSizeClasses = {
    xs: "text-base sm:text-lg",
    sm: "text-lg sm:text-xl",
    md: "text-xl sm:text-2xl lg:text-3xl",
    lg: "text-2xl sm:text-3xl lg:text-4xl xl:text-5xl",
    xl: "text-3xl sm:text-4xl lg:text-5xl xl:text-6xl"
  };

  return (
    <div
      onClick={handleLogoClick}
      className={`cursor-pointer flex items-center gap-2 hover:opacity-80 transition-opacity ${className}`}
    >
      <img
        src="https://cdn.builder.io/api/v1/image/assets%2Ff76c6c8b714542afbf5bc12dc5d88cb4%2F6e1e4f352eb7470183aed315ed8a7ccb?format=webp&width=800&height=1200"
        alt="SkillGo"
        className={`${sizeClasses[size]} object-contain`}
      />
    </div>
  );
};

export default AnansiLogo;
