
package com.example.demo.controllers;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.entity.CartItem;
import com.example.demo.entity.Users;
import com.example.demo.services.CartService;

import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    @Autowired
    CartService cartService;

    // Get the authenticated user from AuthenticationFilter
    private Users getAuthenticatedUser(HttpServletRequest request) {
        return (Users) request.getAttribute("authenticatedUser");
    }

    // ADD TO CART
    @PostMapping("/add")
    public ResponseEntity<Void> addToCart(
            @RequestBody Map<String, Object> body,
            HttpServletRequest httpRequest) {

        Users user = getAuthenticatedUser(httpRequest);

        int productId = ((Number) body.get("productId")).intValue();

        int quantity = body.containsKey("quantity")
                ? ((Number) body.get("quantity")).intValue()
                : 1;

        if (productId <= 0 || quantity <= 0) {
            return ResponseEntity.badRequest().build();
        }

        cartService.addToCart(
                user.getUser_id(),
                productId,
                quantity
        );

        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    // GET CART ITEM COUNT
    @GetMapping("/items/count")
    public ResponseEntity<Integer> getCartCount(
            HttpServletRequest httpRequest) {

        Users user = getAuthenticatedUser(httpRequest);

        int count = cartService.getCartItemCount(user.getUser_id());

        return ResponseEntity.ok(count);
    }

    // UPDATE CART ITEM QUANTITY
    @PutMapping("/update")
    public ResponseEntity<Void> updateCartItemQuantity(
            @RequestBody Map<String, Object> body,
            HttpServletRequest httpRequest) {

        Users user = getAuthenticatedUser(httpRequest);

        int productId = ((Number) body.get("productId")).intValue();
        int quantity = ((Number) body.get("quantity")).intValue();

        if (productId <= 0 || quantity <= 0) {
            return ResponseEntity.badRequest().build();
        }

        cartService.updateCartItemQuantity(
                user.getUser_id(),
                productId,
                quantity
        );

        return ResponseEntity.ok().build();
    }

    // DELETE CART ITEM
    @DeleteMapping("/delete")
    public ResponseEntity<Void> deleteCartItem(
            @RequestBody Map<String, Object> body,
            HttpServletRequest httpRequest) {

        Users user = getAuthenticatedUser(httpRequest);

        int productId = ((Number) body.get("productId")).intValue();

        if (productId <= 0) {
            return ResponseEntity.badRequest().build();
        }

        cartService.deleteCartItem(user.getUser_id(), productId);

        return ResponseEntity.noContent().build();
    }

    // GET CART ITEMS
    @GetMapping("/items")
    public ResponseEntity<List<CartItem>> getCartItems(
            HttpServletRequest httpRequest) {

        Users user = getAuthenticatedUser(httpRequest);

        List<CartItem> cartItems =
                cartService.getCartItems(user.getUser_id());

        return ResponseEntity.ok(cartItems);
    }
}
