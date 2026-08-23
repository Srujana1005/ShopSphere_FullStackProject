package com.example.demo.services;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.demo.entity.CartItem;
import com.example.demo.entity.Product;
import com.example.demo.entity.Users;
import com.example.demo.repository.CartRepository;
import com.example.demo.repository.ProductRepository;
import com.example.demo.repository.userRepository;

@Service
public class CartService {

    @Autowired
    CartRepository cartRepository;

    @Autowired
    userRepository userRepository;

    @Autowired
    ProductRepository productRepository;


    // ADD TO CART
    public void addToCart(int userId, int productId, int quantity) {

        Users user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException("User id not found"));

        Product product = productRepository.findById(productId)
                .orElseThrow(() ->
                        new RuntimeException("Product not found"));

        Optional<CartItem> existingItem =
                cartRepository.findByUserAndProduct(userId, productId);

        if (existingItem.isPresent()) {

            CartItem cartItem = existingItem.get();

            cartItem.setQuantity(
                    cartItem.getQuantity() + quantity
            );

            cartRepository.save(cartItem);

        } else {

            CartItem newItem =
                    new CartItem(user, product, quantity);

            cartRepository.save(newItem);
        }
    }
    


    public int getCartItemCount(int userId) {
        return cartRepository.getTotalCount(userId);
    }
    
    public void updateCartItemQuantity(
            int userId, int productId, int quantity) {

        Users user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "User not found"));

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Product not found"));

        // Fetch cart item for this userId and productId
        Optional<CartItem> existingItem =
                cartRepository.findByUserAndProduct(userId, productId);

        if (existingItem.isPresent()) {

            CartItem cartItem = existingItem.get();

            if (quantity == 0) {
                deleteCartItem(userId, productId);
            } else {
                cartItem.setQuantity(quantity);
                cartRepository.save(cartItem);
            }
        }
    }
    
    
    public void deleteCartItem(int userId, int productId) {

        Users user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "User not found"));

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Product not found"));

        cartRepository.deleteCartItem(userId, productId);
    }
    
    public List<CartItem> getCartItems(int userId) {
        return cartRepository.findByUserId(userId);
    }


   
}