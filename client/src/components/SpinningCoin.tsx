import React, { useState } from 'react';
import { motion } from 'framer-motion';

interface SpinningCoinProps {
    logoUrl?: string;
}

export const SpinningCoinReveal: React.FC<SpinningCoinProps> = ({ logoUrl }) => {
    const [isRevealed, setIsRevealed] = useState(false);
    const [shouldRender, setShouldRender] = useState(true);

    if (!shouldRender) return null;

    return (
        <div className="spinning-coin-overlay">
            <div className="spinning-coin-doors">

                {/* LEFT PANEL */}
                <motion.div
                    initial={{ x: '1%' }}
                    animate={isRevealed ? { x: '-200%' } : { x: 0 }}
                    transition={{ duration: 1.2, ease: [0.7, 0, 0.3, 1], delay: 0.2 }}
                    className="spinning-coin-left"
                />

                {/* RIGHT PANEL */}
                <motion.div
                    initial={{ x: 0 }}
                    animate={isRevealed ? { x: '200%' } : { x: 0 }}
                    transition={{ duration: 1.2, ease: [0.7, 0, 0.3, 1], delay: 0.2 }}
                    onAnimationComplete={() => {
                        if (isRevealed) {
                            setShouldRender(false);
                        }
                    }}
                    className="spinning-coin-right"
                >
                    {/* THE SPINNING COIN */}
                    <motion.div
                        initial={{ scale: 0, rotateY: 0, opacity: 0 }}
                        animate={{ scale: 1.5, rotateY: 360, opacity: 1 }}
                        transition={{ duration: 1.2, ease: "easeOut" }}
                        onAnimationComplete={() => setIsRevealed(true)}
                        className="spinning-coin-element"
                    >
                        <div className="spinning-coin-inner">
                            {logoUrl ? (
                                <img src={logoUrl} alt="Logo" className="spinning-coin-logo" />
                            ) : (
                                <span className="spinning-coin-text">ITG</span>
                            )}
                        </div>
                        <div className="spinning-coin-glare" />
                    </motion.div>
                </motion.div>

            </div>
        </div>
    );
};
