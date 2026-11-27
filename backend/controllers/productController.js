const Product = require('../models/Product');
const cloudinary = require('../config/cloudinary');
const fs = require('fs');
const path = require('path');

const resolveUploadedImage = async (file) => {
    const mimetype = file.mimetype || 'image/jpeg';
    const dataUri = `data:${mimetype};base64,${file.buffer.toString('base64')}`;

    if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
        const result = await cloudinary.uploader.upload(dataUri, { folder: 'groc-eva/products' });
        return result.secure_url;
    }

    if (process.env.VERCEL) {
        if (file.size <= 1.5 * 1024 * 1024) {
            return dataUri;
        }
        throw new Error('Configure Cloudinary credentials for uploading images larger than 1.5MB.');
    }

    const uploadsDir = path.join(__dirname, '../uploads');
    await fs.promises.mkdir(uploadsDir, { recursive: true });
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname || '') || '.jpg';
    const filename = `product-${uniqueSuffix}${ext}`;
    await fs.promises.writeFile(path.join(uploadsDir, filename), file.buffer);
    return `/uploads/${filename}`;
};

const getProducts = async (req, res) => {
    try {
        const products = await Product.find({}).sort({ createdAt: -1 });
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (product) {
            res.json(product);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const defaultCategoryImages = {
    'Fruits': 'https://images.unsplash.com/photo-1611080626919-7cf5a9dbab5b?auto=format&fit=crop&w=800&q=80',
    'Vegetables': 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80',
    'Dairy': 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80',
    'Bakery': 'https://images.unsplash.com/photo-1585478259715-876a6a81fc08?auto=format&fit=crop&w=800&q=80',
    'Grains': 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80',
    'Snacks': 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=800&q=80',
    'Cooking Essentials': 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=800&q=80',
    'Beverages': 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?auto=format&fit=crop&w=800&q=80'
};

const createProduct = async (req, res) => {
    try {
        const { name, detail, description, price, category, stock, imageUrl: bodyImageUrl } = req.body;
        
        let imageUrl = defaultCategoryImages[category] || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80';

        if (req.file) {
            imageUrl = await resolveUploadedImage(req.file);
        } else if (bodyImageUrl) {
            imageUrl = bodyImageUrl;
        }

        const productDetail = detail || description || '';
        const productDesc = description || detail || '';

        const createdProduct = await Product.create({
            name,
            detail: productDetail,
            description: productDesc,
            price: isNaN(Number(price)) ? 0 : Number(price),
            category: category || 'Fruits',
            stock: isNaN(Number(stock)) ? 0 : Number(stock),
            imageUrl
        });

        res.status(201).json(createdProduct);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateProduct = async (req, res) => {
    try {
        const { name, detail, description, price, category, stock, imageUrl: bodyImageUrl } = req.body;
        const product = await Product.findById(req.params.id);

        if (product) {
            product.name = name || product.name;
            product.detail = detail || description || product.detail;
            product.description = description || detail || product.description;
            if (price !== undefined) product.price = Number(price);
            if (category) product.category = category;
            if (stock !== undefined) product.stock = Number(stock);

            if (req.file) {
                product.imageUrl = await resolveUploadedImage(req.file);
            } else if (bodyImageUrl) {
                product.imageUrl = bodyImageUrl;
            }

            const updatedProduct = await product.save();
            res.json(updatedProduct);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (product) {
            await Product.findByIdAndDelete(req.params.id);
            res.json({ message: 'Product removed' });
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct
};