package com.example.demo.services;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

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
import com.example.demo.entity.Product;
import com.example.demo.repository.CartRepository;
import com.example.demo.repository.OrderItemRepository;
import com.example.demo.repository.OrderRepository;
import com.example.demo.repository.ProductRepository;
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
    private final ProductRepository productRepository;

    public PaymentService(
            CartRepository cartRepository,
            OrderRepository orderRepository,
            OrderItemRepository orderItemRepository,
            ProductRepository productRepository) {

        this.cartRepository = cartRepository;
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.productRepository = productRepository;
    }

    // CREATE RAZORPAY ORDER FOR CART

    @Transactional
    public Map<String, Object> createOrder(int userId) throws Exception {

        List<CartItem> cartItems =
                cartRepository.findCartItemsWithProductDetails(userId);

        if (cartItems == null || cartItems.isEmpty()) {
            throw new IllegalArgumentException("Cart is empty");
        }

        BigDecimal totalAmount = BigDecimal.ZERO;
        List<OrderItem> orderItems = new ArrayList<>();

        for (CartItem cartItem : cartItems) {

            int quantity = cartItem.getQuantity();

            if (quantity <= 0) {
                throw new IllegalArgumentException(
                        "Invalid cart quantity");
            }

            Product product = cartItem.getProduct();

            if (product.getStock() == null ||
                    quantity > product.getStock()) {
                throw new IllegalArgumentException(
                        "Insufficient stock for " + product.getName());
            }

            BigDecimal price = product.getPrice();

            if (price == null ||
                    price.compareTo(BigDecimal.ZERO) <= 0) {
                throw new IllegalArgumentException(
                        "Invalid product price");
            }

            price = price.setScale(2, RoundingMode.UNNECESSARY);

            BigDecimal itemTotal =
                    price.multiply(BigDecimal.valueOf(quantity));

            totalAmount = totalAmount.add(itemTotal);

            OrderItem orderItem = new OrderItem();
            orderItem.setProductId(product.getProductId());
            orderItem.setQuantity(quantity);
            orderItem.setPricePerUnit(price);
            orderItem.setTotalPrice(itemTotal);

            orderItems.add(orderItem);
        }

        return createRazorpayOrder(userId, totalAmount, orderItems);
    }

    // BUY NOW - CREATE ORDER FOR ONE PRODUCT ONLY

    @Transactional
    public Map<String, Object> createBuyNowOrder(
            int userId,
            int productId,
            int quantity) throws Exception {

        if (quantity <= 0) {
            throw new IllegalArgumentException(
                    "Quantity must be greater than zero");
        }

        Product product = productRepository.findById(productId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Product not found"));

        if (product.getStock() == null ||
                quantity > product.getStock()) {
            throw new IllegalArgumentException(
                    "Insufficient stock available");
        }

        BigDecimal price = product.getPrice();

        if (price == null ||
                price.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException(
                    "Invalid product price");
        }

        price = price.setScale(2, RoundingMode.UNNECESSARY);

        BigDecimal totalAmount =
                price.multiply(BigDecimal.valueOf(quantity));

        OrderItem orderItem = new OrderItem();

        orderItem.setProductId(product.getProductId());
        orderItem.setQuantity(quantity);
        orderItem.setPricePerUnit(price);
        orderItem.setTotalPrice(totalAmount);

        List<OrderItem> orderItems = new ArrayList<>();
        orderItems.add(orderItem);

        return createRazorpayOrder(userId, totalAmount, orderItems);
    }

    // SHARED RAZORPAY ORDER CREATION

    private Map<String, Object> createRazorpayOrder(
            int userId,
            BigDecimal totalAmount,
            List<OrderItem> orderItems) throws Exception {

        totalAmount = totalAmount.setScale(
                2, RoundingMode.UNNECESSARY);

        int amountInPaise =
                totalAmount.movePointRight(2).intValueExact();

        RazorpayClient razorpayClient =
                new RazorpayClient(
                        razorpayKeyId,
                        razorpayKeySecret);

        JSONObject razorpayRequest = new JSONObject();

        razorpayRequest.put("amount", amountInPaise);
        razorpayRequest.put("currency", "INR");
        razorpayRequest.put(
                "receipt",
                "user_" + userId + "_" +
                        UUID.randomUUID().toString().substring(0, 8)
        );

        com.razorpay.Order razorpayOrder =
                razorpayClient.orders.create(razorpayRequest);

        String razorpayOrderId =
                razorpayOrder.get("id").toString();

        Order order = new Order();

        order.setOrderId(razorpayOrderId);
        order.setUserId(userId);
        order.setTotalAmount(totalAmount);
        order.setStatus(OrderStatus.PENDING);
        order.setCreatedAt(LocalDateTime.now());
        order.setUpdatedAt(LocalDateTime.now());

        Order savedOrder = orderRepository.save(order);

        for (OrderItem orderItem : orderItems) {
            orderItem.setOrder(savedOrder);
        }

        orderItemRepository.saveAll(orderItems);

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
            Order order = orderRepository
                    .findById(razorpayOrderId)
                    .orElse(null);

            if (order == null || order.getUserId() != userId) {
                return false;
            }

            if (order.getStatus() != OrderStatus.PENDING) {
                return false;
            }

            JSONObject attributes = new JSONObject();

            attributes.put("razorpay_order_id", razorpayOrderId);
            attributes.put("razorpay_payment_id", razorpayPaymentId);
            attributes.put("razorpay_signature", razorpaySignature);

            boolean signatureValid =
                    Utils.verifyPaymentSignature(
                            attributes,
                            razorpayKeySecret);

            if (!signatureValid) {
                return false;
            }

            RazorpayClient razorpayClient =
                    new RazorpayClient(
                            razorpayKeyId,
                            razorpayKeySecret);

            Payment payment =
                    razorpayClient.payments.fetch(razorpayPaymentId);

            Object paymentOrderIdValue = payment.get("order_id");
            Object paymentStatusValue = payment.get("status");
            Object currencyValue = payment.get("currency");
            Object paymentAmountValue = payment.get("amount");

            if (paymentOrderIdValue == null ||
                    paymentStatusValue == null ||
                    currencyValue == null ||
                    paymentAmountValue == null) {
                return false;
            }

            if (!razorpayOrderId.equals(
                    paymentOrderIdValue.toString())) {
                return false;
            }

            if (!"captured".equalsIgnoreCase(
                    paymentStatusValue.toString())) {
                return false;
            }

            if (!"INR".equalsIgnoreCase(
                    currencyValue.toString())) {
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

            order.setStatus(OrderStatus.SUCCESS);
            order.setUpdatedAt(LocalDateTime.now());

            orderRepository.save(order);

            // Remove only products included in this paid order.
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