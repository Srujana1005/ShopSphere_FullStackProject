
package com.example.demo.services;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.json.JSONObject;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.entity.CartItem;
import com.example.demo.entity.Order;
import com.example.demo.entity.OrderItem;
import com.example.demo.entity.OrderStatus;
import com.example.demo.repository.CartRepository;
import com.example.demo.repository.OrderItemRepository;
import com.example.demo.repository.OrderRepository;
import com.razorpay.Payment;
import com.razorpay.RazorpayClient;
import com.razorpay.Utils;

@Service
public class PaymentService {

    private static final Logger logger =
            LoggerFactory.getLogger(PaymentService.class);

    @Value("${razorpay.key_id}")
    private String razorpayKeyId;

    @Value("${razorpay.key_secret}")
    private String razorpayKeySecret;

    private final CartRepository cartRepository;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;

    public PaymentService(
            CartRepository cartRepository,
            OrderRepository orderRepository,
            OrderItemRepository orderItemRepository) {

        this.cartRepository = cartRepository;
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
    }

    // CREATE RAZORPAY ORDER

    @Transactional
    public Map<String, Object> createOrder(int userId) throws Exception {

        List<CartItem> cartItems =
                cartRepository.findCartItemsWithProductDetails(userId);

        if (cartItems == null || cartItems.isEmpty()) {
            throw new IllegalArgumentException("Cart is empty");
        }

        BigDecimal totalAmount = BigDecimal.ZERO;

        List<OrderItem> orderItems = new ArrayList<>();

        // Calculate amount using database product prices

        for (CartItem cartItem : cartItems) {

            int quantity = cartItem.getQuantity();

            if (quantity <= 0) {
                throw new IllegalArgumentException(
                        "Invalid cart quantity");
            }

            BigDecimal price =
                    cartItem.getProduct().getPrice();

            if (price == null ||
                    price.compareTo(BigDecimal.ZERO) <= 0) {

                throw new IllegalArgumentException(
                        "Invalid product price");
            }

            price = price.setScale(
                    2,
                    RoundingMode.UNNECESSARY);

            BigDecimal itemTotal =
                    price.multiply(BigDecimal.valueOf(quantity));

            totalAmount = totalAmount.add(itemTotal);

            OrderItem orderItem = new OrderItem();

            orderItem.setProductId(
                    cartItem.getProduct().getProductId());

            orderItem.setQuantity(quantity);

            orderItem.setPricePerUnit(price);

            orderItem.setTotalPrice(itemTotal);

            orderItems.add(orderItem);
        }

        totalAmount = totalAmount.setScale(
                2,
                RoundingMode.UNNECESSARY);

        int amountInPaise =
                totalAmount.movePointRight(2).intValueExact();

        // Create Razorpay order

        RazorpayClient razorpayClient =
                new RazorpayClient(
                        razorpayKeyId,
                        razorpayKeySecret);

        JSONObject razorpayRequest = new JSONObject();

        razorpayRequest.put("amount", amountInPaise);
        razorpayRequest.put("currency", "INR");
        razorpayRequest.put("receipt", "user_" + userId);

        com.razorpay.Order razorpayOrder =
                razorpayClient.orders.create(razorpayRequest);

        String razorpayOrderId =
                razorpayOrder.get("id").toString();

        // Save order in database

        Order order = new Order();

        order.setOrderId(razorpayOrderId);
        order.setUserId(userId);
        order.setTotalAmount(totalAmount);
        order.setStatus(OrderStatus.PENDING);
        order.setCreatedAt(LocalDateTime.now());
        order.setUpdatedAt(LocalDateTime.now());

        Order savedOrder = orderRepository.save(order);

        // Save order items

        for (OrderItem orderItem : orderItems) {
            orderItem.setOrder(savedOrder);
        }

        orderItemRepository.saveAll(orderItems);

        // Return order details to frontend

        Map<String, Object> response = new HashMap<>();

        response.put("orderId", razorpayOrderId);
        response.put("amount", amountInPaise);
        response.put("currency", "INR");

        return response;
    }

    // VERIFY RAZORPAY PAYMENT

    @Transactional
    public boolean verifyPayment(
            String razorpayOrderId,
            String razorpayPaymentId,
            String razorpaySignature,
            int userId) {

        try {

            // Find order in database

            Order order = orderRepository
                    .findById(razorpayOrderId)
                    .orElse(null);

            if (order == null) {
                return false;
            }

            // Check order ownership

            if (order.getUserId() != userId) {
                return false;
            }

            // Only pending orders can be verified

            if (order.getStatus() != OrderStatus.PENDING) {
                return false;
            }

            // Verify Razorpay signature

            JSONObject attributes = new JSONObject();

            attributes.put(
                    "razorpay_order_id",
                    razorpayOrderId);

            attributes.put(
                    "razorpay_payment_id",
                    razorpayPaymentId);

            attributes.put(
                    "razorpay_signature",
                    razorpaySignature);

            boolean signatureValid =
                    Utils.verifyPaymentSignature(
                            attributes,
                            razorpayKeySecret);

            if (!signatureValid) {
                return false;
            }

            // Fetch payment details directly from Razorpay

            RazorpayClient razorpayClient =
                    new RazorpayClient(
                            razorpayKeyId,
                            razorpayKeySecret);

            Payment payment =
                    razorpayClient.payments.fetch(razorpayPaymentId);

            // FIXED: Safely convert Razorpay response values

            Object paymentOrderIdValue =
                    payment.get("order_id");

            Object paymentStatusValue =
                    payment.get("status");

            Object currencyValue =
                    payment.get("currency");

            if (paymentOrderIdValue == null ||
                    paymentStatusValue == null ||
                    currencyValue == null) {
                return false;
            }

            String paymentOrderId =
                    paymentOrderIdValue.toString();

            String paymentStatus =
                    paymentStatusValue.toString();

            String currency =
                    currencyValue.toString();

            // Verify order ID

            if (!razorpayOrderId.equals(paymentOrderId)) {
                return false;
            }

            // Verify captured payment

            if (!"captured".equalsIgnoreCase(paymentStatus)) {
                return false;
            }

            // Verify currency

            if (!"INR".equalsIgnoreCase(currency)) {
                return false;
            }

            // Verify payment amount

            Object paymentAmountValue =
                    payment.get("amount");

            if (paymentAmountValue == null) {
                return false;
            }

            int paidAmount = new BigDecimal(
                    paymentAmountValue.toString()
            ).intValueExact();

            int expectedAmount = order.getTotalAmount()
                    .movePointRight(2)
                    .intValueExact();

            if (paidAmount != expectedAmount) {
                return false;
            }

            // Mark order as successful

            order.setStatus(OrderStatus.SUCCESS);
            order.setUpdatedAt(LocalDateTime.now());

            orderRepository.save(order);

            // Remove purchased products from user's cart

            for (OrderItem item : order.getOrderItems()) {

                cartRepository.deleteCartItem(
                        userId,
                        item.getProductId());
            }

            return true;

        } catch (Exception e) {

            logger.error(
                    "Payment verification failed for order {}",
                    razorpayOrderId,
                    e);

            return false;
        }
    }
}
