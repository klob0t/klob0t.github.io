'use client'
import React, { useEffect, useRef } from 'react'
import { IoCloseOutline } from 'react-icons/io5'
import styles from './index.module.css'
import AdvancedCarousel from './Embla'
import './Embla/embla.css'
import { EmblaOptionsType } from 'embla-carousel'
import { gsap } from 'gsap'
import { usePopupStore } from '@/app/lib/store/popupStore'
import CustomEase from 'gsap/CustomEase'

const OPTIONS: EmblaOptionsType = {
    loop: true,
    slidesToScroll: 'auto',
    containScroll: 'trimSnaps'
}

export default function CarouselPopup() {
    const { isOpen, images, closePopup } = usePopupStore()
    const containerRef = useRef<HTMLDivElement>(null);
    const popupRef = useRef<HTMLDivElement>(null);


    useEffect(() => {
        if (isOpen) {
            gsap.set(containerRef.current, { opacity: 0 });

            gsap.to(containerRef.current, { opacity: 1, duration: 0.3 });
            gsap.fromTo(popupRef.current,
                {
                    scale: 0,
                    opacity: 0
                },
                {
                    scale: 1,
                    opacity: 1,
                    duration: 0.5,
                    ease: CustomEase.create("custom", "M0,0 C0,0 0.113,-0.013 0.272,0.233 0.454,0.519 0.408,1.107 0.665,1.024 0.735,0.999 1,1 1,1 ")
                }
            );
        }
    }, [isOpen]);


    const handleClose = () => {

        gsap.to(popupRef.current, {
            scale: 0.95,
            opacity: 0,
            duration: 0.3,
            ease: 'bounce.inOut'
        });


        gsap.to(containerRef.current, {
            opacity: 0,
            duration: 0.3,
            delay: 0.1,
            onComplete: () => closePopup()
        });
    };


    useEffect(() => {
        if (isOpen) {
            document.body.classList.add('no-scroll');
        }
        return () => {
            document.body.classList.remove('no-scroll');
        }
    }, [isOpen]);

    if (!isOpen) {
        return null;
    }

    return (
        <div
            className={styles.overlay}
            ref={containerRef}
            onClick={handleClose}
            style={{ opacity: 0, display: 'flex' }}
        >
            <div className={styles.popup} ref={popupRef} onClick={(e) => e.stopPropagation()}>
                <button className={styles.closeButton} onClick={handleClose}>
                    <IoCloseOutline />
                </button>
                <AdvancedCarousel images={images} options={OPTIONS} />
            </div>
        </div>
    )
}
