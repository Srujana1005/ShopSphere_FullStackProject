
package com.example.demo.repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.example.demo.entity.Order;
import com.example.demo.entity.OrderStatus;

@Repository
public interface OrderRepository extends JpaRepository<Order, String> {


    // =====================================================
    // DAILY SUCCESSFUL ORDERS
    // =====================================================

    @Query("""
        SELECT o
        FROM Order o
        WHERE o.createdAt >= :start
        AND o.createdAt < :end
        AND o.status = :status
    """)
    List<Order> findSuccessfulOrdersByDate(
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end,
            @Param("status") OrderStatus status
    );


    // =====================================================
    // MONTHLY SUCCESSFUL ORDERS
    // =====================================================

    @Query("""
        SELECT o
        FROM Order o
        WHERE o.createdAt >= :start
        AND o.createdAt < :end
        AND o.status = :status
    """)
    List<Order> findSuccessfulOrdersByMonth(
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end,
            @Param("status") OrderStatus status
    );


    // =====================================================
    // YEARLY SUCCESSFUL ORDERS
    // =====================================================

    @Query("""
        SELECT o
        FROM Order o
        WHERE o.createdAt >= :start
        AND o.createdAt < :end
        AND o.status = :status
    """)
    List<Order> findSuccessfulOrdersByYear(
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end,
            @Param("status") OrderStatus status
    );


    // =====================================================
    // OVERALL BUSINESS
    // =====================================================

    @Query("""
        SELECT COALESCE(SUM(o.totalAmount), 0)
        FROM Order o
        WHERE o.status = :status
    """)
    BigDecimal calculateOverallBusiness(
            @Param("status") OrderStatus status
    );


    // =====================================================
    // ORDERS BY STATUS
    // =====================================================

    List<Order> findAllByStatus(OrderStatus status);
}

