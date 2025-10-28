import { useState, useEffect } from 'react';

const Gallery = ({ images, propertyName }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isLightboxOpen, setIsLightboxOpen] = useState(false);

    // If only one image, use it; otherwise create array with main image + additional images
    const imageArray = Array.isArray(images) ? images : [images];

    const nextImage = () => {
        setCurrentIndex((prevIndex) => 
            prevIndex === imageArray.length - 1 ? 0 : prevIndex + 1
        );
    };

    const prevImage = () => {
        setCurrentIndex((prevIndex) => 
            prevIndex === 0 ? imageArray.length - 1 : prevIndex - 1
        );
    };

    const openLightbox = () => {
        setIsLightboxOpen(true);
    };

    const closeLightbox = () => {
        setIsLightboxOpen(false);
    };

    const goToImage = (index) => {
        setCurrentIndex(index);
    };

    // Keyboard navigation
    useEffect(() => {
        const handleKeyDown = (event) => {
            if (!isLightboxOpen) return;
            
            switch (event.key) {
                case 'Escape':
                    closeLightbox();
                    break;
                case 'ArrowLeft':
                    event.preventDefault();
                    prevImage();
                    break;
                case 'ArrowRight':
                    event.preventDefault();
                    nextImage();
                    break;
                default:
                    break;
            }
        };

        if (isLightboxOpen) {
            document.addEventListener('keydown', handleKeyDown);
            document.body.style.overflow = 'hidden'; // Prevent background scrolling
        }

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = 'unset';
        };
    }, [isLightboxOpen, currentIndex, imageArray.length]);

    return (
        <div className="gallery">
            <div className="gallery-main">
                <img
                    src={imageArray[currentIndex]}
                    alt={`${propertyName} - Image ${currentIndex + 1}`}
                    className="gallery-main-image"
                    onClick={openLightbox}
                />
                
                {imageArray.length > 1 && (
                    <>
                        <button 
                            className="gallery-nav gallery-prev"
                            onClick={prevImage}
                            disabled={imageArray.length <= 1}
                        >
                            ‹
                        </button>
                        <button 
                            className="gallery-nav gallery-next"
                            onClick={nextImage}
                            disabled={imageArray.length <= 1}
                        >
                            ›
                        </button>
                        
                        <div className="gallery-counter">
                            {currentIndex + 1} / {imageArray.length}
                        </div>
                    </>
                )}
            </div>

            {imageArray.length > 1 && (
                <div className="gallery-thumbnails">
                    {imageArray.map((image, index) => (
                        <img
                            key={index}
                            src={image}
                            alt={`${propertyName} - Thumbnail ${index + 1}`}
                            className={`thumbnail ${index === currentIndex ? 'active' : ''}`}
                            onClick={() => goToImage(index)}
                        />
                    ))}
                </div>
            )}

            {/* Lightbox Modal */}
            {isLightboxOpen && (
                <div className="lightbox" onClick={closeLightbox}>
                    <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
                        <button className="lightbox-close" onClick={closeLightbox}>
                            ×
                        </button>
                        <img
                            src={imageArray[currentIndex]}
                            alt={`${propertyName} - Full Size`}
                            className="lightbox-image"
                        />
                        
                        {imageArray.length > 1 && (
                            <>
                                <button 
                                    className="lightbox-nav lightbox-prev"
                                    onClick={prevImage}
                                >
                                    ‹
                                </button>
                                <button 
                                    className="lightbox-nav lightbox-next"
                                    onClick={nextImage}
                                >
                                    ›
                                </button>
                                
                                <div className="lightbox-counter">
                                    {currentIndex + 1} / {imageArray.length}
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Gallery;
