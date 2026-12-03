package com.ticketflow.booking.config;

import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;

/**
 * Kafka topic'lerini uygulama açılışında otomatik oluşturur.
 * docker-compose'da KAFKA_AUTO_CREATE_TOPICS_ENABLE=true olsa da
 * burada tanımlamak daha güvenli — partition ve replica sayısı da belirleniyor.
 *
 * Topics:
 *   booking-created   → booking-service → payment-service
 *   booking-cancelled → booking-service → notification-service
 *   payment-completed → payment-service → booking-service + notification-service
 *   payment-failed    → payment-service → booking-service + notification-service
 */
@Configuration
public class KafkaConfig {

    @Bean
    public NewTopic bookingCreatedTopic() {
        return TopicBuilder.name("booking-created").partitions(1).replicas(1).build();
    }

    @Bean
    public NewTopic bookingCancelledTopic() {
        return TopicBuilder.name("booking-cancelled").partitions(1).replicas(1).build();
    }

    @Bean
    public NewTopic paymentCompletedTopic() {
        return TopicBuilder.name("payment-completed").partitions(1).replicas(1).build();
    }

    @Bean
    public NewTopic paymentFailedTopic() {
        return TopicBuilder.name("payment-failed").partitions(1).replicas(1).build();
    }
}
