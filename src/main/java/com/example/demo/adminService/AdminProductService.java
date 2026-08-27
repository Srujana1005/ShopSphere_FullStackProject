package com.example.demo.adminService;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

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

    public Product addProductWithImage(
            String name,
            String description,
            Double price,
            Integer stock,
            Integer categoryId,
            String imageUrl) {

        // Validate category
        Optional<Category> category =
                categoryRepository.findById(categoryId);

        if (category.isEmpty()) {
            throw new IllegalArgumentException(
                    "Invalid category ID"
            );
        }

        // Create product
        Product product = new Product();

        product.setName(name);
        product.setDescription(description);
        product.setPrice(BigDecimal.valueOf(price));
        product.setStock(stock);
        product.setCategory(category.get());

        product.setCreatedAt(LocalDateTime.now());
        product.setUpdatedAt(LocalDateTime.now());

        Product savedProduct =
                productRepository.save(product);


        // Create product image
        if (imageUrl == null || imageUrl.trim().isEmpty()) {

            throw new IllegalArgumentException(
                    "Product image URL cannot be empty"
            );
        }

        ProductImage productImage =
                new ProductImage();

        productImage.setProduct(savedProduct);
        productImage.setImageUrl(imageUrl);

        productImageRepository.save(productImage);

        return savedProduct;
    }


    // =====================================================
    // UPDATE PRODUCT
    // =====================================================

    public Product updateProduct(
            Integer productId,
            String name,
            String description,
            Double price,
            Integer stock,
            Integer categoryId,
            String imageUrl) {

        // -------------------------------------------------
        // Find product
        // -------------------------------------------------

        Optional<Product> productOptional =
                productRepository.findById(productId);

        if (productOptional.isEmpty()) {

            throw new IllegalArgumentException(
                    "Product not found"
            );
        }

        Product product =
                productOptional.get();


        // -------------------------------------------------
        // Validate category
        // -------------------------------------------------

        Optional<Category> category =
                categoryRepository.findById(categoryId);

        if (category.isEmpty()) {

            throw new IllegalArgumentException(
                    "Invalid category ID"
            );
        }


        // -------------------------------------------------
        // Update product details
        // -------------------------------------------------

        product.setName(name);

        product.setDescription(description);

        product.setPrice(
                BigDecimal.valueOf(price)
        );

        product.setStock(stock);

        product.setCategory(
                category.get()
        );

        product.setUpdatedAt(
                LocalDateTime.now()
        );


        // -------------------------------------------------
        // Save updated product
        // -------------------------------------------------

        Product updatedProduct =
                productRepository.save(product);


        // -------------------------------------------------
        // Update image
        // -------------------------------------------------

        if (imageUrl == null ||
                imageUrl.trim().isEmpty()) {

            throw new IllegalArgumentException(
                    "Product image URL cannot be empty"
            );
        }


        /*
         * We delete the existing image and create
         * the updated image.
         */

        productImageRepository
                .deleteByProductId(productId);


        ProductImage productImage =
                new ProductImage();

        productImage.setProduct(updatedProduct);

        productImage.setImageUrl(imageUrl);

        productImageRepository.save(productImage);


        return updatedProduct;
    }

 // =====================================================
 // GET PRODUCT BY ID
 // =====================================================

 public Product getProductById(Integer productId) {

     return productRepository.findById(productId)
             .orElseThrow(
                     () -> new IllegalArgumentException(
                             "Product not found"
                     )
             );
 }
    // =====================================================
    // DELETE PRODUCT
    // =====================================================

    public void deleteProduct(Integer productId) {

        // Check product
        if (!productRepository.existsById(productId)) {

            throw new IllegalArgumentException(
                    "Product not found"
            );
        }


        // Delete associated images
        productImageRepository
                .deleteByProductId(productId);


        // Delete product
        productRepository.deleteById(productId);
    }


    // =====================================================
    // GET ALL PRODUCTS
    // =====================================================

    public List<Product> getAllProducts() {

        return productRepository.findAll();
    }
}