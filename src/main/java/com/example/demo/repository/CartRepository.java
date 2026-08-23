package com.example.demo.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.demo.entity.CartItem;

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
}