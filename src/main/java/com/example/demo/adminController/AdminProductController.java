package com.example.demo.adminController;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.adminService.AdminProductService;
import com.example.demo.entity.Product;

@RestController
@RequestMapping("/admin/products")
public class AdminProductController {

    private final AdminProductService adminProductService;

    public AdminProductController(
            AdminProductService adminProductService) {

        this.adminProductService = adminProductService;
    }


    // =====================================================
    // ADD PRODUCT
    // =====================================================

    @PostMapping("/add")
    public ResponseEntity<?> addProduct(
            @RequestBody Map<String, Object> productRequest) {

        try {

            String name =
                    (String) productRequest.get("name");

            String description =
                    (String) productRequest.get("description");

            Double price =
                    Double.valueOf(
                            String.valueOf(
                                    productRequest.get("price")
                            )
                    );

            Integer stock =
                    Integer.valueOf(
                            String.valueOf(
                                    productRequest.get("stock")
                            )
                    );

            Integer categoryId =
                    Integer.valueOf(
                            String.valueOf(
                                    productRequest.get("categoryId")
                            )
                    );

            String imageUrl =
                    (String) productRequest.get("imageUrl");


            Product addedProduct =
                    adminProductService.addProductWithImage(
                            name,
                            description,
                            price,
                            stock,
                            categoryId,
                            imageUrl
                    );


            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(addedProduct);

        } catch (IllegalArgumentException e) {

            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(e.getMessage());

        } catch (Exception e) {

            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Something went wrong");
        }
    }


    // =====================================================
    // GET PRODUCT BY ID
    // =====================================================

    @GetMapping("/{productId}")
    public ResponseEntity<?> getProductById(
            @PathVariable Integer productId) {

        try {

            Product product =
                    adminProductService.getProductById(
                            productId
                    );

            return ResponseEntity.ok(product);

        } catch (IllegalArgumentException e) {

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());

        } catch (Exception e) {

            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Something went wrong");
        }
    }


    // =====================================================
    // UPDATE PRODUCT
    // =====================================================

    @PutMapping("/{productId}")
    public ResponseEntity<?> updateProduct(
            @PathVariable Integer productId,
            @RequestBody Map<String, Object> productRequest) {

        try {

            String name =
                    (String) productRequest.get("name");

            String description =
                    (String) productRequest.get("description");

            Double price =
                    Double.valueOf(
                            String.valueOf(
                                    productRequest.get("price")
                            )
                    );

            Integer stock =
                    Integer.valueOf(
                            String.valueOf(
                                    productRequest.get("stock")
                            )
                    );

            Integer categoryId =
                    Integer.valueOf(
                            String.valueOf(
                                    productRequest.get("categoryId")
                            )
                    );

            String imageUrl =
                    (String) productRequest.get("imageUrl");


            Product updatedProduct =
                    adminProductService.updateProduct(
                            productId,
                            name,
                            description,
                            price,
                            stock,
                            categoryId,
                            imageUrl
                    );


            return ResponseEntity.ok(updatedProduct);

               } catch (IllegalArgumentException e) {

            e.printStackTrace();

            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(e.getMessage());

        } catch (Exception e) {

            e.printStackTrace();

            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(e.getMessage());
        }
    }


    // =====================================================
    // DELETE PRODUCT
    // =====================================================

    @DeleteMapping("/{productId}")
    public ResponseEntity<?> deleteProduct(
            @PathVariable Integer productId) {

        try {

            adminProductService.deleteProduct(
                    productId
            );

            return ResponseEntity.ok(
                    Map.of(
                            "message",
                            "Product deleted successfully"
                    )
            );

        } catch (IllegalArgumentException e) {

            e.printStackTrace();

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());

        } catch (Exception e) {

            e.printStackTrace();

            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(e.getMessage());
        }
    }


    // =====================================================
    // GET ALL PRODUCTS
    // =====================================================

    @GetMapping
    public ResponseEntity<?> getAllProducts() {

        try {

            return ResponseEntity.ok(
                    adminProductService.getAllProducts()
            );

        } catch (Exception e) {

            return ResponseEntity
                    .status(
                            HttpStatus.INTERNAL_SERVER_ERROR
                    )
                    .body("Something went wrong");
        }
    }
}