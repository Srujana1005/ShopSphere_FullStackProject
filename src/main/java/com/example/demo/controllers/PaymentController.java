package com.example.demo.controllers;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.entity.OrderItem;
import com.example.demo.entity.Users;
import com.example.demo.services.PaymentService;

import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/payment")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    /**
     * Create Razorpay Order
     *
     * POST /payment/create
     */
    @PostMapping("/create")
    public ResponseEntity<String> createPaymentOrder(
            @RequestBody Map<String, Object> requestBody,
            HttpServletRequest request) {

        try {
            // Get authenticated user from JWT authentication filter
            Users user = (Users) request.getAttribute("authenticatedUser");

            if (user == null) {
                return ResponseEntity
                        .status(HttpStatus.UNAUTHORIZED)
                        .body("User not authenticated");
            }

            // Get total amount
            Object totalAmountObject = requestBody.get("totalAmount");

            if (totalAmountObject == null) {
                return ResponseEntity
                        .badRequest()
                        .body("totalAmount is required");
            }

            BigDecimal totalAmount =
                    new BigDecimal(totalAmountObject.toString());

            // Get cart items
            Object cartItemsObject = requestBody.get("cartItems");

            if (cartItemsObject == null) {
                return ResponseEntity
                        .badRequest()
                        .body("cartItems are required");
            }

            @SuppressWarnings("unchecked")
            List<Map<String, Object>> cartItemsRaw =
                    (List<Map<String, Object>>) cartItemsObject;

            // Convert cart items to OrderItem objects
            List<OrderItem> cartItems = cartItemsRaw.stream()
                    .map(item -> {

                        OrderItem orderItem = new OrderItem();

                        // Product ID
                        Object productIdObject = item.get("productId");

                        if (productIdObject == null) {
                            throw new IllegalArgumentException(
                                    "productId is missing");
                        }

                        Integer productId =
                                ((Number) productIdObject).intValue();

                        orderItem.setProductId(productId);

                        // Quantity
                        Object quantityObject = item.get("quantity");

                        if (quantityObject == null) {
                            throw new IllegalArgumentException(
                                    "quantity is missing");
                        }

                        Integer quantity =
                                ((Number) quantityObject).intValue();

                        orderItem.setQuantity(quantity);

                        // Price
                        Object priceObject = item.get("price");

                        if (priceObject == null) {
                            throw new IllegalArgumentException(
                                    "price is missing");
                        }

                        BigDecimal pricePerUnit =
                                new BigDecimal(priceObject.toString());

                        orderItem.setPricePerUnit(pricePerUnit);

                        // Total price
                        BigDecimal totalPrice =
                                pricePerUnit.multiply(
                                        BigDecimal.valueOf(quantity)
                                );

                        orderItem.setTotalPrice(totalPrice);

                        return orderItem;

                    })
                    .collect(Collectors.toList());

            // Create Razorpay order
            String razorpayOrderId =
                    paymentService.createOrder(
                            user.getUser_id(),
                            totalAmount,
                            cartItems
                    );

            return ResponseEntity.ok(razorpayOrderId);

        } catch (Exception e) {

            e.printStackTrace();

            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body("Error creating payment order: " + e.getMessage());
        }
    }

    /**
     * Verify Razorpay Payment
     *
     * POST /payment/verify
     */
    @PostMapping("/verify")
    public ResponseEntity<String> verifyPayment(
            @RequestBody Map<String, Object> requestBody,
            HttpServletRequest request) {

        try {

            // Get authenticated user
            Users user =
                    (Users) request.getAttribute("authenticatedUser");

            if (user == null) {
                return ResponseEntity
                        .status(HttpStatus.UNAUTHORIZED)
                        .body("User not authenticated");
            }

            int userId = user.getUser_id();

            // Razorpay Order ID
            String razorpayOrderId =
                    (String) requestBody.get("razorpayOrderId");

            // Razorpay Payment ID
            String razorpayPaymentId =
                    (String) requestBody.get("razorpayPaymentId");

            // Razorpay Signature
            String razorpaySignature =
                    (String) requestBody.get("razorpaySignature");

            if (razorpayOrderId == null ||
                    razorpayPaymentId == null ||
                    razorpaySignature == null) {

                return ResponseEntity
                        .badRequest()
                        .body("Razorpay payment details are missing");
            }

            // Verify payment
            boolean isVerified =
                    paymentService.verifyPayment(
                            razorpayOrderId,
                            razorpayPaymentId,
                            razorpaySignature,
                            userId
                    );

            if (isVerified) {

                return ResponseEntity.ok(
                        "Payment verified successfully"
                );

            } else {

                return ResponseEntity
                        .status(HttpStatus.BAD_REQUEST)
                        .body("Payment verification failed");
            }

        } catch (Exception e) {

            e.printStackTrace();

            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(
                            "Error verifying payment: "
                                    + e.getMessage()
                    );
        }
    }
}