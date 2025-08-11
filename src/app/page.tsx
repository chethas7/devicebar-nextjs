// src/app/page.tsx
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { toast } from 'react-toastify';

interface Product {
  _id: string;
  name: string;
  images: string[];
  price: number;
  brand?: string;
  slug: string;
  isFeatured: boolean;
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProducts() {
      try {
        const res = await fetch('/api/admin/products'); // Use the GET route to fetch all products
        const data = await res.json();

        if (res.ok) {
          setProducts(data.products);
          toast.success('Products loaded successfully!');
        } else {
          toast.error(data.message || 'Failed to fetch products.');
        }
      } catch (error) {
        console.error('Network error:', error);
        toast.error('Network error. Failed to fetch products.');
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, []);

  if (loading) {
    return <div className="flex flex-col items-center justify-center min-h-[calc(100vh-128px)] p-24 text-gray-900 dark:text-white">Loading products...</div>;
  }

  return (
    <div className="container mx-auto p-4 md:p-8">
      <h1 className="text-4xl font-bold mb-6 text-gray-900 dark:text-white">Featured Products</h1>
      <p className="text-lg text-gray-700 dark:text-gray-300 mb-8">
        Check out our latest and greatest PC accessories.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {products.map((product) => (
          <Link href={`/products/${product.slug}`} key={product._id} className="block group">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden transition-all duration-300 transform group-hover:scale-105">
              <img
                src={product.images[0] || 'https://placehold.co/600x400/cccccc/ffffff?text=No+Image'}
                alt={product.name}
                className="w-full h-48 object-cover"
              />
              <div className="p-4">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-200">
                  {product.name}
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {product.brand}
                </p>
                <p className="text-lg font-bold text-gray-900 dark:text-white mt-2">
                  ${product.price.toFixed(2)}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}