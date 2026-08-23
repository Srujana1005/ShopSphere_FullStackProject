package com.example.demo.controllers;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.entity.CartItem;
import com.example.demo.entity.Users;
import com.example.demo.repository.userRepository;
import com.example.demo.services.CartService;

@RestController
@RequestMapping("/api/cart")
@CrossOrigin(
    origins = "http://localhost:5174",
    allowCredentials = "true"
)
public class CartController {

    @Autowired
    CartService cartService;

    @Autowired
    userRepository userRepository;


    // ADD TO CART
    @PostMapping("/add")
    public ResponseEntity<Void> addToCart(
            @RequestBody Map<String, Object> request) {

        String userName =
                (String) request.get("username");

        int productId =
                (int) request.get("productId");

        int quantity =
                request.containsKey("quantity")
                        ? (int) request.get("quantity")
                        : 1;

        Users user =
                userRepository.findByUsername(userName)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "User with username not present"
                                ));

        cartService.addToCart(
                user.getUser_id(),
                productId,
                quantity
        );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .build();
    }


  
    


    @GetMapping("/items/count")
    public ResponseEntity<Integer> getCartCount(@RequestParam String username){
        Users user = userRepository.findByUsername(username)
            .orElseThrow(() -> new RuntimeException("UserWith " + username + " Not Found"));

        int count = cartService.getCartItemCount(user.getUser_id());
        return ResponseEntity.ok(count);
    }
    @PutMapping("/update")
    public ResponseEntity<Void> updateCartItemQuantity(
            @RequestBody Map<String, Object> request) {

        String username = (String) request.get("username");
        int productId = (int) request.get("productId");
        int quantity = (int) request.get("quantity");

        // Fetch the user using username
        Users user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException(
                        "User not found with username: " + username));

        // Update the cart item quantity
        cartService.updateCartItemQuantity(
                user.getUser_id(), productId, quantity);

        return ResponseEntity.status(HttpStatus.OK).build();
    }
    
    @DeleteMapping("/delete")
    public ResponseEntity<Void> deleteCartItem(
            @RequestBody Map<String, Object> request) {

        String username = (String) request.get("username");
        int productId = (int) request.get("productId");

        // Fetch the user using username
        Users user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException(
                        "User not found with username: " + username));

        // Delete the cart item
        cartService.deleteCartItem(user.getUser_id(), productId);

        return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
    }
    @GetMapping("/items")
    public ResponseEntity<List<CartItem>> getCartItems(
            @RequestParam String username) {

        Users user = userRepository.findByUsername(username)
                .orElseThrow(() ->
                        new RuntimeException("User not found with username: " + username));

        List<CartItem> cartItems =
                cartService.getCartItems(user.getUser_id());

        return ResponseEntity.ok(cartItems);
    }
}