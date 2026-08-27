package com.example.demo.adminService;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

import com.example.demo.entity.Order;
import com.example.demo.entity.OrderItem;
import com.example.demo.entity.OrderStatus;
import com.example.demo.repository.OrderItemRepository;
import com.example.demo.repository.OrderRepository;
import com.example.demo.repository.ProductRepository;

@Service
public class AdminBusinessService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final ProductRepository productRepository;

    public AdminBusinessService(
            OrderRepository orderRepository,
            OrderItemRepository orderItemRepository,
            ProductRepository productRepository) {

        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.productRepository = productRepository;
    }

    
 // =====================================================
 // DAILY BUSINESS
 // =====================================================

 public Map<String, Object> calculateDailyBusiness(LocalDate date) {

     LocalDateTime start =
             date.atStartOfDay();

     LocalDateTime end =
             date.plusDays(1).atStartOfDay();

     List<Order> successfulOrders =
             orderRepository.findSuccessfulOrdersByDate(
                     start,
                     end,
                     OrderStatus.SUCCESS
             );

     Map<String, Object> response =
             calculateBusinessMetrics(successfulOrders);

     response.put("reportType", "DAILY");
     response.put("date", date.toString());

     return response;
 }


 // =====================================================
 // MONTHLY BUSINESS
 // =====================================================

 public Map<String, Object> calculateMonthlyBusiness(
         int month,
         int year) {

     if (month < 1 || month > 12) {
         throw new IllegalArgumentException(
                 "Month must be between 1 and 12"
         );
     }

     LocalDate firstDay =
             LocalDate.of(year, month, 1);

     LocalDate nextMonth =
             firstDay.plusMonths(1);

     LocalDateTime start =
             firstDay.atStartOfDay();

     LocalDateTime end =
             nextMonth.atStartOfDay();

     List<Order> successfulOrders =
             orderRepository.findSuccessfulOrdersByMonth(
                     start,
                     end,
                     OrderStatus.SUCCESS
             );

     Map<String, Object> response =
             calculateBusinessMetrics(successfulOrders);

     response.put("reportType", "MONTHLY");
     response.put("month", month);
     response.put("year", year);

     return response;
 }


 // =====================================================
 // YEARLY BUSINESS
 // =====================================================

 public Map<String, Object> calculateYearlyBusiness(
         int year) {

     LocalDate firstDay =
             LocalDate.of(year, 1, 1);

     LocalDate nextYear =
             firstDay.plusYears(1);

     LocalDateTime start =
             firstDay.atStartOfDay();

     LocalDateTime end =
             nextYear.atStartOfDay();

     List<Order> successfulOrders =
             orderRepository.findSuccessfulOrdersByYear(
                     start,
                     end,
                     OrderStatus.SUCCESS
             );

     Map<String, Object> response =
             calculateBusinessMetrics(successfulOrders);

     response.put("reportType", "YEARLY");
     response.put("year", year);

     return response;
 }


 // =====================================================
 // OVERALL BUSINESS
 // =====================================================

 public Map<String, Object> calculateOverallBusiness() {

     List<Order> successfulOrders =
             orderRepository.findAllByStatus(
                     OrderStatus.SUCCESS
             );

     BigDecimal totalBusiness =
             orderRepository.calculateOverallBusiness(
                     OrderStatus.SUCCESS
             );

     Map<String, Object> response =
             calculateBusinessMetrics(successfulOrders);

     response.put(
             "totalBusiness",
             totalBusiness != null
                     ? totalBusiness.doubleValue()
                     : 0.0
     );

     response.put(
             "reportType",
             "OVERALL"
     );

     return response;
 }
 


    // =====================================================
    // BUSINESS METRICS
    // =====================================================

    private Map<String, Object> calculateBusinessMetrics(
            List<Order> orders) {

        double totalRevenue = 0.0;

        Map<String, Integer> categorySales =
                new HashMap<>();


        // -------------------------------------------------
        // PROCESS SUCCESSFUL ORDERS
        // -------------------------------------------------

        for (Order order : orders) {

            if (order.getTotalAmount() != null) {

                totalRevenue +=
                        order.getTotalAmount().doubleValue();
            }


            // -------------------------------------------------
            // ORDER ITEMS
            // -------------------------------------------------

            List<OrderItem> items =
                    orderItemRepository.findByOrderId(
                            order.getOrderId()
                    );


            for (OrderItem item : items) {

                String categoryName =
                        productRepository
                                .findCategoryNameByProductId(
                                        item.getProductId()
                                );

                if (categoryName == null) {
                    categoryName = "Unknown";
                }

                categorySales.put(
                        categoryName,
                        categorySales.getOrDefault(
                                categoryName,
                                0
                        ) + item.getQuantity()
                );
            }
        }


        // -------------------------------------------------
        // RESPONSE
        // -------------------------------------------------

        Map<String, Object> metrics =
                new HashMap<>();

        metrics.put(
                "totalRevenue",
                totalRevenue
        );

        metrics.put(
                "categorySales",
                categorySales
        );

        return metrics;
    }
}

