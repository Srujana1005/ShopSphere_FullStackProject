package com.example.demo.controllers;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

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

    // NORMAL CART CHECKOUT

    @PostMapping("/create")
    public ResponseEntity<?> createPaymentOrder(
            HttpServletRequest request) {

        try {
            Users user = (Users) request.getAttribute(
                    "authenticatedUser");

            if (user == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body("User not authenticated");
            }

            Map<String, Object> orderDetails =
                    paymentService.createOrder(user.getUser_id());

            return ResponseEntity.ok(orderDetails);

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(e.getMessage());

        } catch (Exception e) {
            return ResponseEntity.status(
                    HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Unable to create payment order");
        }
    }

    // BUY NOW - SINGLE PRODUCT CHECKOUT

    @PostMapping("/create/buy-now")
    public ResponseEntity<?> createBuyNowOrder(
            @RequestBody Map<String, Object> body,
            HttpServletRequest request) {

        try {
            Users user = (Users) request.getAttribute(
                    "authenticatedUser");

            if (user == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body("User not authenticated");
            }

            Object productIdValue = body.get("productId");
            Object quantityValue = body.get("quantity");

            if (productIdValue == null || quantityValue == null) {
                return ResponseEntity.badRequest()
                        .body("Product ID and quantity are required");
            }

            int productId = Integer.parseInt(
                    productIdValue.toString());

            int quantity = Integer.parseInt(
                    quantityValue.toString());

            if (productId <= 0 || quantity <= 0) {
                return ResponseEntity.badRequest()
                        .body("Invalid product or quantity");
            }

            Map<String, Object> orderDetails =
                    paymentService.createBuyNowOrder(
                            user.getUser_id(),
                            productId,
                            quantity
                    );

            return ResponseEntity.ok(orderDetails);

        } catch (NumberFormatException e) {
            return ResponseEntity.badRequest()
                    .body("Invalid product ID or quantity");

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(e.getMessage());

        } catch (Exception e) {
            return ResponseEntity.status(
                    HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Unable to create Buy Now order");
        }
    }

    // VERIFY PAYMENT

    @PostMapping("/verify")
    public ResponseEntity<String> verifyPayment(
            @RequestBody Map<String, Object> requestBody,
            HttpServletRequest request) {

        Users user = (Users) request.getAttribute(
                "authenticatedUser");

        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("User not authenticated");
        }

        Object orderId = requestBody.get("razorpayOrderId");
        Object paymentId = requestBody.get("razorpayPaymentId");
        Object signature = requestBody.get("razorpaySignature");

        if (!(orderId instanceof String) ||
                !(paymentId instanceof String) ||
                !(signature instanceof String) ||
                ((String) orderId).isBlank() ||
                ((String) paymentId).isBlank() ||
                ((String) signature).isBlank()) {

            return ResponseEntity.badRequest()
                    .body("Invalid payment details");
        }

        try {
            boolean verified = paymentService.verifyPayment(
                    (String) orderId,
                    (String) paymentId,
                    (String) signature,
                    user.getUser_id()
            );

            if (verified) {
                return ResponseEntity.ok(
                        "Payment verified successfully");
            }

            return ResponseEntity.badRequest()
                    .body("Payment verification failed");

        } catch (Exception e) {
            return ResponseEntity.status(
                    HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Unable to verify payment");
        }
    }
}