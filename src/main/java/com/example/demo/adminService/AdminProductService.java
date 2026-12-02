
package com.example.demo.adminService;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.entity.Category;
import com.example.demo.entity.Product;
import com.example.demo.entity.ProductImage;
import com.example.demo.repository.CategoryRepository;
import com.example.demo.repository.ProductImageRepository;
import com.example.demo.repository.ProductRepository;

@Service
public class AdminProductService {

    private final ProductRepository productRepository;
    private final ProductImageRepository productImageRepository;
    private final CategoryRepository categoryRepository;

    public AdminProductService(
            ProductRepository productRepository,
            ProductImageRepository productImageRepository,
            CategoryRepository categoryRepository) {

        this.productRepository = productRepository;
        this.productImageRepository = productImageRepository;
        this.categoryRepository = categoryRepository;
    }

    // =====================================================
    // ADD PRODUCT
    // =====================================================

    @Transactional
    public Product addProductWithImage(
            String name,
            String description,
            Double price,
            Integer stock,
            Integer categoryId,
            String imageUrl) {

        // Validate inputs
        validateProductDetails(name, price, stock, imageUrl);

        // Validate category
        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Invalid category ID")
                );

        // Create product
        Product product = new Product();

        product.setName(name.trim());
        product.setDescription(description);
        product.setPrice(BigDecimal.valueOf(price));
        product.setStock(stock);
        product.setCategory(category);

        LocalDateTime now = LocalDateTime.now();

        product.setCreatedAt(now);
        product.setUpdatedAt(now);

        Product savedProduct = productRepository.save(product);

        // Save product image
        ProductImage productImage = new ProductImage();

        productImage.setProduct(savedProduct);
        productImage.setImageUrl(imageUrl.trim());

        productImageRepository.save(productImage);

        return savedProduct;
    }

    // =====================================================
    // UPDATE PRODUCT
    // =====================================================

    @Transactional
    public Product updateProduct(
            Integer productId,
            String name,
            String description,
            Double price,
            Integer stock,
            Integer categoryId,
            String imageUrl) {

        // Validate inputs before modifying database
        validateProductDetails(name, price, stock, imageUrl);

        // Find existing product
        Product product = productRepository.findById(productId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Product not found")
                );

        // Validate category
        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Invalid category ID")
                );

        LocalDateTime now = LocalDateTime.now();

        // Preserve original creation timestamp.
        // Repair it only if the existing database value is NULL.
        if (product.getCreatedAt() == null) {
            product.setCreatedAt(now);
        }

        // Update product details
        product.setName(name.trim());
        product.setDescription(description);
        product.setPrice(BigDecimal.valueOf(price));
        product.setStock(stock);
        product.setCategory(category);
        product.setUpdatedAt(now);

        // Save updated product
        Product updatedProduct = productRepository.save(product);

        // Delete old product images
        productImageRepository.deleteByProductId(productId);

        // Save updated image
        ProductImage productImage = new ProductImage();

        productImage.setProduct(updatedProduct);
        productImage.setImageUrl(imageUrl.trim());

        productImageRepository.save(productImage);

        return updatedProduct;
    }

    // =====================================================
    // VALIDATE PRODUCT DETAILS
    // =====================================================

    private void validateProductDetails(
            String name,
            Double price,
            Integer stock,
            String imageUrl) {

        if (name == null || name.trim().isEmpty()) {
            throw new IllegalArgumentException(
                    "Product name cannot be empty"
            );
        }

        if (price == null || !Double.isFinite(price) || price < 0) {
            throw new IllegalArgumentException(
                    "Invalid product price"
            );
        }

        if (stock == null || stock < 0) {
            throw new IllegalArgumentException(
                    "Invalid product stock"
            );
        }

        if (imageUrl == null || imageUrl.trim().isEmpty()) {
            throw new IllegalArgumentException(
                    "Product image URL cannot be empty"
            );
        }
    }

    // =====================================================
    // GET PRODUCT BY ID
    // =====================================================

    public Product getProductById(Integer productId) {

        return productRepository.findById(productId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Product not found")
                );
    }

    // =====================================================
    // DELETE PRODUCT
    // =====================================================


@Transactional
public void deleteProduct(Integer productId) {

    // Check whether product exists
    if (!productRepository.existsById(productId)) {
        throw new IllegalArgumentException("Product not found");
    }

    // Delete associated product images first
    productImageRepository.deleteByProductId(productId);

    // Direct JPQL bulk delete
    int deleted = productRepository.deleteProductDirectly(productId);

    if (deleted == 0) {
        throw new IllegalStateException("Product could not be deleted");
    }
}

    // =====================================================
    // GET ALL PRODUCTS
    // =====================================================

    public List<Product> getAllProducts() {

        return productRepository.findAll();
    }
}
