package com.example.demo.controllers;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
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


    // GET CART
    @GetMapping("/{username}")
    public ResponseEntity<List<CartItem>> getCart(
            @org.springframework.web.bind.annotation.PathVariable String username) {

        Users user =
                userRepository.findByUsername(username)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "User with username not present"
                                ));

        List<CartItem> cart =
                cartService.getCart(user.getUser_id());

        return ResponseEntity.ok(cart);
    }
}