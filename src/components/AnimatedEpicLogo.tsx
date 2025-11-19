import { motion } from 'motion/react';
import epicLogo from 'figma:asset/80686123af5c1a7870c96da15858f848f471df62.png';

interface AnimatedEpicLogoProps {
  logoUrl?: string;
  primaryColor?: string;
  secondaryColor?: string;
}

export default function AnimatedEpicLogo({ 
  logoUrl, 
  primaryColor = '#7cb342', 
  secondaryColor = '#ff8c42' 
}: AnimatedEpicLogoProps = {}) {
  return (
    <div className="flex flex-col items-center justify-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ 
          opacity: 1, 
          scale: 1,
        }}
        transition={{ duration: 0.5 }}
        className="relative w-32 h-32 flex items-center justify-center"
      >
        {/* Pulsing glow effect - bottom layer */}
        <motion.div
          className="absolute rounded-full z-0"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.1, 0.3],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          style={{
            width: '120px',
            height: '120px',
            left: '50%',
            top: '50%',
            marginLeft: '-60px',
            marginTop: '-60px',
            background: `radial-gradient(circle, ${primaryColor}4d 0%, transparent 70%)`,
          }}
        />
        
        <motion.img
          src={logoUrl || epicLogo}
          alt="Logo"
          className="w-32 h-32 object-contain relative z-10"
          animate={{
            y: [0, -10, 0],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        
        {/* Rotating ring around logo - top layer */}
        <motion.div
          className="absolute rounded-full border-4 border-transparent z-20 pointer-events-none"
          animate={{
            rotate: 360,
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "linear"
          }}
          style={{
            width: '140px',
            height: '140px',
            left: '50%',
            top: '50%',
            marginLeft: '-70px',
            marginTop: '-70px',
            borderTopColor: primaryColor,
            borderRightColor: secondaryColor,
          }}
        />
      </motion.div>
      
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className="text-sm text-muted-foreground mt-6"
      >
        Loading brands...
      </motion.p>
      
      {/* Loading dots animation */}
      <motion.div className="flex gap-1 mt-2">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="w-2 h-2 rounded-full bg-[#7cb342]"
            animate={{
              y: [0, -8, 0],
              opacity: [0.3, 1, 0.3],
            }}
            transition={{
              duration: 0.6,
              repeat: Infinity,
              delay: i * 0.15,
              ease: "easeInOut"
            }}
          />
        ))}
      </motion.div>
    </div>
  );
}
