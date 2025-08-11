// src/components/ImageUploader.tsx
'use client';

import React, { useState, ChangeEvent, useRef } from 'react';
import { IoCloudUploadOutline, IoCloseCircleOutline } from 'react-icons/io5';
import { toast } from 'react-toastify';

interface ImageUploaderProps {
    onMainImageChange: (url: string) => void;
    onShowcaseImagesChange: (urls: string[]) => void;
    maxShowcaseImages: number;
}

const CLOUDINARY_CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const CLOUDINARY_UPLOAD_PRESET = 'DeviceBar'; // Make sure this is your correct preset name

export default function ImageUploader({ onMainImageChange, onShowcaseImagesChange, maxShowcaseImages }: ImageUploaderProps) {
    const [mainImage, setMainImage] = useState<string | null>(null);
    const [showcasePreviews, setShowcasePreviews] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const showcaseInputRef = useRef<HTMLInputElement>(null);
    const mainImageInputRef = useRef<HTMLInputElement>(null);

    // Function to upload a single image to Cloudinary
    const uploadImage = async (file: File): Promise<string | null> => {
        if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) {
            toast.error('Cloudinary configuration missing.');
            return null;
        }

        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

        try {
            const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, {
                method: 'POST',
                body: formData,
            });

            const data = await res.json();
            if (res.ok && data.secure_url) {
                toast.success(`Image uploaded successfully: ${file.name}`);
                return data.secure_url;
            } else {
                toast.error(`Image upload failed for ${file.name}.`);
                return null;
            }
        } catch (error) {
            console.error('Cloudinary upload error:', error);
            toast.error('Network error during image upload.');
            return null;
        }
    };

    const handleMainImageChange = async (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setLoading(true);
            const url = await uploadImage(file);
            if (url) {
                setMainImage(url);
                onMainImageChange(url);
            }
            setLoading(false);
            if (mainImageInputRef.current) mainImageInputRef.current.value = '';
        }
    };

    const handleShowcaseFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const selectedFiles = Array.from(e.target.files).slice(0, maxShowcaseImages - showcasePreviews.length);
            if (selectedFiles.length === 0) return;

            setLoading(true);

            const uploadPromises = selectedFiles.map(uploadImage);
            const uploadedUrls = await Promise.all(uploadPromises);

            const successfulUploads = uploadedUrls.filter(url => url !== null) as string[];

            const newPreviews = [...showcasePreviews, ...successfulUploads];
            setShowcasePreviews(newPreviews);
            onShowcaseImagesChange(newPreviews);
            setLoading(false);

            if (showcaseInputRef.current) {
                showcaseInputRef.current.value = '';
            }
        }
    };

    const handleRemoveShowcaseImage = (indexToRemove: number) => {
        const updatedPreviews = showcasePreviews.filter((_, index) => index !== indexToRemove);
        setShowcasePreviews(updatedPreviews);
        onShowcaseImagesChange(updatedPreviews);
    };

    return (
        <div className="space-y-4">
            <h2 className="text-xl font-semibold mb-4">Upload Images</h2>
            {/* Main Image Upload */}
            <div className="space-y-2">
                <label className="block text-sm font-medium mb-1">Main Image (Thumbnail)</label>
                <div className="flex flex-wrap gap-4">
                    {mainImage ? (
                        <div className="relative w-24 h-24">
                            <img src={mainImage} alt="Main product preview" className="w-full h-full object-cover rounded-lg border-2 border-pink-600 dark:border-pink-400" />
                            <button
                                type="button"
                                onClick={() => {
                                    setMainImage(null);
                                    onMainImageChange('');
                                    if (mainImageInputRef.current) mainImageInputRef.current.value = '';
                                }}
                                className="absolute -top-2 -right-2 text-red-500 dark:text-red-400 hover:text-red-600 transition-colors duration-200"
                                aria-label="Remove main image"
                            >
                                <IoCloseCircleOutline className="h-6 w-6 bg-white dark:bg-gray-800 rounded-full" />
                            </button>
                        </div>
                    ) : (
                        <label htmlFor="main-image-upload" className="relative w-24 h-24 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg flex items-center justify-center cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200">
                            <IoCloudUploadOutline className="h-8 w-8 text-gray-400" />
                            <input
                                id="main-image-upload"
                                type="file"
                                accept="image/*"
                                onChange={handleMainImageChange}
                                className="sr-only"
                                ref={mainImageInputRef}
                            />
                        </label>
                    )}
                </div>
            </div>

            {/* Showcase Images Upload */}
            <div className="space-y-2">
                <label className="block text-sm font-medium mb-1">Showcase Images (Max {maxShowcaseImages})</label>
                <div className="flex flex-wrap gap-4">
                    {showcasePreviews.map((preview, index) => (
                        <div key={index} className="relative w-24 h-24">
                            <img src={preview} alt="Product preview" className="w-full h-full object-cover rounded-lg border-2 border-gray-300 dark:border-gray-600" />
                            <button
                                type="button"
                                onClick={() => handleRemoveShowcaseImage(index)}
                                className="absolute -top-2 -right-2 text-red-500 dark:text-red-400 hover:text-red-600 transition-colors duration-200"
                                aria-label="Remove image"
                            >
                                <IoCloseCircleOutline className="h-6 w-6 bg-white dark:bg-gray-800 rounded-full" />
                            </button>
                        </div>
                    ))}
                    {showcasePreviews.length < maxShowcaseImages && (
                        <label htmlFor="showcase-image-upload" className="relative w-24 h-24 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg flex items-center justify-center cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200">
                            <IoCloudUploadOutline className="h-8 w-8 text-gray-400" />
                            <input
                                id="showcase-image-upload"
                                type="file"
                                multiple
                                accept="image/*"
                                onChange={handleShowcaseFileChange}
                                className="sr-only"
                                ref={showcaseInputRef}
                            />
                        </label>
                    )}
                </div>
            </div>
            {loading && <p className="text-sm text-gray-500 mt-2">Uploading images...</p>}
        </div>
    );
}
