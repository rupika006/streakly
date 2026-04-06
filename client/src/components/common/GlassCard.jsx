import { motion } from 'framer-motion';

const GlassCard = ({ children, className = '', animate = true, delay = 0, style = {}, ...props }) => {
  const content = (
    <div 
      className={`glass ${className}`} 
      style={{ 
        padding: '24px',
        position: 'relative',
        overflow: 'hidden',
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );

  if (animate) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ 
          duration: 0.5, 
          delay, 
          ease: [0.16, 1, 0.3, 1] 
        }}
      >
        {content}
      </motion.div>
    );
  }

  return content;
};

export default GlassCard;
