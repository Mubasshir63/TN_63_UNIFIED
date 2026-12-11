import React from 'react';
import leader from '../assets/leader.webp?inline';
import emblem from '../assets/tn-emblem.webp?inline';

/**
 * The leader's photo (top left) and the Tamil Nadu emblem (top right).
 * Shown only on the splash and the sign-in / sign-up screens, so they are gone once the person is inside the app.
 */
const Patrons: React.FC<{ size?: number; delay?: string }> = ({ size = 60, delay = '0s' }) => (
    <>
        <img src={leader} alt="Leader" width={size} height={size} draggable={false}
            className="absolute top-4 left-4 z-30 rounded-full shadow-lg fx-rise"
            style={{ width: size, height: size, objectFit: 'cover', animationDelay: delay }} />
        <img src={emblem} alt="Government of Tamil Nadu emblem" width={size} height={size} draggable={false}
            className="absolute top-4 right-4 z-30 rounded-full shadow-lg fx-rise"
            style={{ width: size, height: size, objectFit: 'cover', animationDelay: delay }} />
    </>
);

export default Patrons;
