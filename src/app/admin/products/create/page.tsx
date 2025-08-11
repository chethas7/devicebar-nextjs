// src/app/admin/products/create/page.tsx
'use client';

import { useState, useEffect, FormEvent } from 'react';
import { toast } from 'react-toastify';
import { IoCloudUploadOutline } from 'react-icons/io5';
import { useRouter } from 'next/navigation';
import { useAppSelector } from '@/lib/redux/hooks';
import ImageUploader from '@/components/ImageUploader';

// Placeholder types for data fetched from API
interface Category {
    _id: string;
    name: string;
    slug: string;
}

interface Specification {
    _id: string;
    name: string;
    slug: string;
    type: 'string' | 'number' | 'boolean' | 'enum';
    unit?: string;
    possibleValues?: string[];
    category: string;
}

interface ProductSpecification {
    attribute: string;
    value: string | number | boolean;
}

export default function CreateProductPage() {
    const { isLoggedIn, user } = useAppSelector((state) => state.auth);
    const router = useRouter();

    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [price, setPrice] = useState<number | ''>('');
    const [stock, setStock] = useState<number | ''>('');
    const [brand, setBrand] = useState('');
    const [model, setModel] = useState('');
    const [images, setImages] = useState<string[]>([]);
    const [category, setCategory] = useState('');
    const [isFeatured, setIsFeatured] = useState(false);
    const [productSpecs, setProductSpecs] = useState<ProductSpecification[]>([]);

    const [categories, setCategories] = useState<Category[]>([]);
    const [specifications, setSpecifications] = useState<Specification[]>([]);
    const [loading, setLoading] = useState(false);

    // Redirect if not logged in or not admin
    useEffect(() => {
        if (!isLoggedIn || !user?.isAdmin) {
            router.push('/');
        }
    }, [isLoggedIn, user, router]);

    // Fetch categories and specifications
    useEffect(() => {
        async function fetchData() {
            setLoading(true);
            try {
                const categoryRes = await fetch('/api/admin/categories');
                const categoryData = await categoryRes.json();
                if (categoryRes.ok) {
                    setCategories(categoryData.categories);
                } else {
                    toast.error(categoryData.message || 'Failed to fetch categories.');
                }

                const specRes = await fetch('/api/admin/specifications');
                const specData = await specRes.json();
                if (specRes.ok) {
                    setSpecifications(specData.specifications);
                } else {
                    toast.error(specData.message || 'Failed to fetch specifications.');
                }
            } catch (error) {
                console.error('Fetch error:', error);
                toast.error('Network error during data fetching.');
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, []);

    const filteredSpecifications = specifications.filter(
        (spec) => spec.category === category
    );

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setLoading(true);

        const newProduct = {
            name,
            description,
            price: Number(price),
            stock: Number(stock),
            brand,
            model,
            images,
            category,
            isFeatured,
            specifications: productSpecs.filter((spec) => spec.value !== ''),
        };

        try {
            const res = await fetch('/api/admin/products', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newProduct),
            });

            const data = await res.json();

            if (res.ok) {
                toast.success(data.message || 'Product created successfully!');
                setName('');
                setDescription('');
                setPrice('');
                setStock('');
                setBrand('');
                setModel('');
                setImages([]);
                setCategory('');
                setIsFeatured(false);
                setProductSpecs([]);
            } else {
                toast.error(data.message || 'Failed to create product.');
            }
        } catch (error) {
            console.error('Error creating product:', error);
            toast.error('Network error. Failed to create product.');
        } finally {
            setLoading(false);
        }
    };

    const handleSpecChange = (
        specId: string,
        value: string | number | boolean
    ) => {
        setProductSpecs((prevSpecs) => {
            const existingSpec = prevSpecs.find(
                (spec) => spec.attribute === specId
            );
            if (existingSpec) {
                return prevSpecs.map((spec) =>
                    spec.attribute === specId ? { ...spec, value } : spec
                );
            } else {
                return [...prevSpecs, { attribute: specId, value }];
            }
        });
    };

    const getSpecValue = (specId: string) => {
        return productSpecs.find((spec) => spec.attribute === specId)?.value;
    };

    if (!isLoggedIn || !user?.isAdmin) {
        return null;
    }

    return (
        <div className="container mx-auto p-4 md:p-8">
            <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">
                Add Items
            </h1>
            <form
                onSubmit={handleSubmit}
                className="space-y-6 bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg"
            >
                {/* Image Upload */}
                <ImageUploader onImageUrlsChange={setImages} maxImages={4} />

                {/* Product name & description */}
                <div>
                    <label
                        htmlFor="name"
                        className="block text-sm font-medium mb-1"
                    >
                        Product name
                    </label>
                    <input
                        type="text"
                        id="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        placeholder="Type here"
                        className="mt-1 block w-full px-3 py-2 border-gray-300 dark:border-gray-600 rounded-md shadow-sm dark:bg-gray-700 dark:text-white"
                    />
                </div>
                <div>
                    <label
                        htmlFor="description"
                        className="block text-sm font-medium mb-1"
                    >
                        Product description
                    </label>
                    <textarea
                        id="description"
                        rows={4}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        required
                        placeholder="Write content here"
                        className="mt-1 block w-full px-3 py-2 border-gray-300 dark:border-gray-600 rounded-md shadow-sm dark:bg-gray-700 dark:text-white"
                    />
                </div>

                {/* Category, Brand, Model, Price, Stock */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label
                            htmlFor="category"
                            className="block text-sm font-medium mb-1"
                        >
                            Product category
                        </label>
                        <select
                            id="category"
                            value={category}
                            onChange={(e) => {
                                setCategory(e.target.value);
                                setProductSpecs([]);
                            }}
                            required
                            className="mt-1 block w-full px-3 py-2 border-gray-300 dark:border-gray-600 rounded-md shadow-sm dark:bg-gray-700 dark:text-white"
                        >
                            <option value="">Select a category</option>
                            {categories.map((cat) => (
                                <option key={cat._id} value={cat._id}>
                                    {cat.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label
                            htmlFor="price"
                            className="block text-sm font-medium mb-1"
                        >
                            Product Price
                        </label>
                        <input
                            type="number"
                            id="price"
                            value={price}
                            onChange={(e) => setPrice(Number(e.target.value))}
                            required
                            placeholder="25"
                            min="0"
                            className="mt-1 block w-full px-3 py-2 border-gray-300 dark:border-gray-600 rounded-md shadow-sm dark:bg-gray-700 dark:text-white"
                        />
                    </div>
                    <div>
                        <label
                            htmlFor="stock"
                            className="block text-sm font-medium mb-1"
                        >
                            Stock
                        </label>
                        <input
                            type="number"
                            id="stock"
                            value={stock}
                            onChange={(e) => setStock(Number(e.target.value))}
                            required
                            min="0"
                            className="mt-1 block w-full px-3 py-2 border-gray-300 dark:border-gray-600 rounded-md shadow-sm dark:bg-gray-700 dark:text-white"
                        />
                    </div>
                    <div>
                        <label
                            htmlFor="brand"
                            className="block text-sm font-medium mb-1"
                        >
                            Brand
                        </label>
                        <input
                            type="text"
                            id="brand"
                            value={brand}
                            onChange={(e) => setBrand(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 border-gray-300 dark:border-gray-600 rounded-md shadow-sm dark:bg-gray-700 dark:text-white"
                        />
                    </div>
                    <div>
                        <label
                            htmlFor="model"
                            className="block text-sm font-medium mb-1"
                        >
                            Model
                        </label>
                        <input
                            type="text"
                            id="model"
                            value={model}
                            onChange={(e) => setModel(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 border-gray-300 dark:border-gray-600 rounded-md shadow-sm dark:bg-gray-700 dark:text-white"
                        />
                    </div>
                </div>

                {/* Dynamic Specifications */}
                {category && filteredSpecifications.length > 0 && (
                    <div className="space-y-4">
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                            Specifications ({categories.find((c) => c._id === category)?.name})
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {filteredSpecifications.map((spec) => (
                                <div key={spec._id}>
                                    <label
                                        htmlFor={spec.slug}
                                        className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                                    >
                                        {spec.name} {spec.unit ? `(${spec.unit})` : ''}
                                    </label>
                                    {spec.type === 'number' && (
                                        <input
                                            type="number"
                                            id={spec.slug}
                                            value={(getSpecValue(spec._id) as number) || ''}
                                            onChange={(e) =>
                                                handleSpecChange(spec._id, Number(e.target.value))
                                            }
                                            className="mt-1 block w-full px-3 py-2 border-gray-300 dark:border-gray-600 rounded-md shadow-sm dark:bg-gray-700 dark:text-white"
                                        />
                                    )}
                                    {spec.type === 'string' && (
                                        <input
                                            type="text"
                                            id={spec.slug}
                                            value={(getSpecValue(spec._id) as string) || ''}
                                            onChange={(e) =>
                                                handleSpecChange(spec._id, e.target.value)
                                            }
                                            className="mt-1 block w-full px-3 py-2 border-gray-300 dark:border-gray-600 rounded-md shadow-sm dark:bg-gray-700 dark:text-white"
                                        />
                                    )}
                                    {spec.type === 'boolean' && (
                                        <input
                                            type="checkbox"
                                            id={spec.slug}
                                            checked={(getSpecValue(spec._id) as boolean) || false}
                                            onChange={(e) =>
                                                handleSpecChange(spec._id, e.target.checked)
                                            }
                                            className="mt-1 h-4 w-4 text-pink-600 border-gray-300 dark:border-gray-600 rounded dark:bg-gray-700 dark:text-white"
                                        />
                                    )}
                                    {spec.type === 'enum' && spec.possibleValues && (
                                        <select
                                            id={spec.slug}
                                            value={(getSpecValue(spec._id) as string) || ''}
                                            onChange={(e) =>
                                                handleSpecChange(spec._id, e.target.value)
                                            }
                                            className="mt-1 block w-full px-3 py-2 border-gray-300 dark:border-gray-600 rounded-md shadow-sm dark:bg-gray-700 dark:text-white"
                                        >
                                            <option value="">Select a value</option>
                                            {spec.possibleValues.map((val) => (
                                                <option key={val} value={val}>
                                                    {val}
                                                </option>
                                            ))}
                                        </select>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Bestseller Checkbox */}
                <div className="flex items-center">
                    <input
                        type="checkbox"
                        id="bestseller"
                        checked={isFeatured}
                        onChange={(e) => setIsFeatured(e.target.checked)}
                        className="h-4 w-4 text-pink-600 dark:text-pink-400 focus:ring-pink-500 border-gray-300 dark:border-gray-600 rounded"
                    />
                    <label
                        htmlFor="bestseller"
                        className="ml-2 block text-sm font-medium text-gray-900 dark:text-white"
                    >
                        Add to bestseller
                    </label>
                </div>

                {/* Submit Button */}
                <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-black dark:bg-pink-600 hover:bg-gray-800 dark:hover:bg-pink-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500 transition-colors duration-200 disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                    {loading ? 'Adding...' : 'ADD'}
                </button>
            </form>
        </div>
    );
}
