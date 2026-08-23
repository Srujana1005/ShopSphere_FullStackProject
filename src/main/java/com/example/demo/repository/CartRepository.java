package com.example.demo.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.demo.entity.CartItem;

import jakarta.transaction.Transactional;

public interface CartRepository extends JpaRepository<CartItem, Integer> {

    // Find a specific product already present in user's cart
    @Query("""
        SELECT c
        FROM CartItem c
        WHERE c.user.user_id = :userId
        AND c.product.productId = :productId
    """)
    Optional<CartItem> findByUserAndProduct(
            @Param("userId") Integer userId,
            @Param("productId") Integer productId
    );

    // Get all cart items of a user
    @Query("""
        SELECT c
        FROM CartItem c
        WHERE c.user.user_id = :userId
    """)
    List<CartItem> findByUserId(
            @Param("userId") Integer userId
    );

    // Get total quantity in user's cart
    @Query("""
        SELECT COALESCE(SUM(c.quantity), 0)
        FROM CartItem c
        WHERE c.user.user_id = :userId
    """)
    int getTotalCount(
            @Param("userId") Integer userId
    );
    
    @Query("UPDATE CartItem c SET c.quantity = :quantity WHERE c.id = :cartItemId")
    void updateCartItemQuantity(int cartItemId, int quantity);
    
    @Modifying
    @Transactional
    @Query("""
        DELETE FROM CartItem c
        WHERE c.user.user_id = :userId
        AND c.product.productId = :productId
    """)
    void deleteCartItem(
            @Param("userId") int userId,
            @Param("productId") int productId);
}