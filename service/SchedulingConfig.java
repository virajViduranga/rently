package com.rently.rently_backend.service;

import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;

@Configuration
@EnableScheduling
public class SchedulingConfig {
    // Activates @Scheduled background workers in MarketplaceSchedulerService
}

