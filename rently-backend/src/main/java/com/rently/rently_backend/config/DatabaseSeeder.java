package com.rently.rently_backend.config;

import com.rently.rently_backend.model.*;
import com.rently.rently_backend.model.enums.*;
import com.rently.rently_backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.bson.types.ObjectId;
import org.springframework.boot.CommandLineRunner;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.geo.GeoJsonPoint;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.*;

@Slf4j
@Component
@RequiredArgsConstructor
public class DatabaseSeeder implements CommandLineRunner {

    private final MongoTemplate mongoTemplate;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        log.info("Checking Rently MongoDB seed data...");

        Map<String, Category> categoriesBySlug = seedCategoriesIfNeeded();
        Map<String, User> usersByKey = seedTestUsersIfNeeded();
        Organization businessOrg = seedOrganizationIfNeeded(usersByKey.get("business"));
        seedSampleListingsAndAvailabilityIfNeeded(categoriesBySlug, usersByKey, businessOrg);

        log.info("============================================================================");
        log.info("RENTLY DATABASE SEEDING COMPLETE — TEST CREDENTIALS:");
        log.info("  [Customer]          email: customer@rently.lk  | password: Password123!");
        log.info("  [Item/Svc Provider] email: provider@rently.lk  | password: Password123!");
        log.info("  [Business Provider] email: business@rently.lk  | password: Password123!");
        log.info("  [Super Admin]       email: admin@rently.lk     | password: Admin123!");
        log.info("============================================================================");
    }

    // ------------------------------------------------------------------------
    // 1. SEED CATEGORIES (3 ITEM + 3 SERVICE Categories)
    // ------------------------------------------------------------------------
    private Map<String, Category> seedCategoriesIfNeeded() {
        Map<String, Category> map = new HashMap<>();

        List<Category> initialCategories = List.of(
                Category.builder()
                        .name("Power Tools & Hardware")
                        .slug("tools-and-hardware")
                        .categoryType("ITEM")
                        .iconUrl("https://cdn.rently.lk/icons/power-tools.svg")
                        .isActive(true)
                        .policyRules(Category.PolicyRules.builder()
                                .minKycTierForProvider(KycTier.TIER_2_NIC_SELFIE)
                                .minKycTierForCustomer(KycTier.TIER_1_PHONE_EMAIL)
                                .requiresMandatoryConditionPhotos(true)
                                .requiresFunctionalVideoTest(true)
                                .recommendedDepositPercentage(25.0)
                                .platformCommissionPercent(10.0)
                                .defaultTurnaroundBufferMinutes(60)
                                .build())
                        .attributeSchema(List.of(
                                new Category.AttributeFieldSchema("powerSource", "Power Source", "SELECT", null, true),
                                new Category.AttributeFieldSchema("voltage", "Voltage", "NUMBER", "V", false)
                        ))
                        .build(),

                Category.builder()
                        .name("Cameras, Projectors & Electronics")
                        .slug("cameras-and-electronics")
                        .categoryType("ITEM")
                        .iconUrl("https://cdn.rently.lk/icons/cameras.svg")
                        .isActive(true)
                        .policyRules(Category.PolicyRules.builder()
                                .minKycTierForProvider(KycTier.TIER_2_NIC_SELFIE)
                                .minKycTierForCustomer(KycTier.TIER_2_NIC_SELFIE)
                                .requiresMandatoryConditionPhotos(true)
                                .requiresFunctionalVideoTest(true)
                                .recommendedDepositPercentage(30.0)
                                .platformCommissionPercent(10.0)
                                .defaultTurnaroundBufferMinutes(90)
                                .build())
                        .attributeSchema(List.of(
                                new Category.AttributeFieldSchema("resolution", "Resolution", "TEXT", null, false),
                                new Category.AttributeFieldSchema("includesMemoryCard", "Includes SD Card", "BOOLEAN", null, false)
                        ))
                        .build(),

                Category.builder()
                        .name("Party, Event & Camping Gear")
                        .slug("event-and-camping-gear")
                        .categoryType("ITEM")
                        .iconUrl("https://cdn.rently.lk/icons/camping-events.svg")
                        .isActive(true)
                        .policyRules(Category.PolicyRules.builder()
                                .minKycTierForProvider(KycTier.TIER_1_PHONE_EMAIL)
                                .minKycTierForCustomer(KycTier.TIER_1_PHONE_EMAIL)
                                .requiresMandatoryConditionPhotos(true)
                                .requiresFunctionalVideoTest(false)
                                .recommendedDepositPercentage(20.0)
                                .platformCommissionPercent(10.0)
                                .defaultTurnaroundBufferMinutes(120)
                                .build())
                        .attributeSchema(List.of(
                                new Category.AttributeFieldSchema("capacityPersons", "Capacity (Persons)", "NUMBER", "pax", false)
                        ))
                        .build(),

                Category.builder()
                        .name("Electrical & Appliance Repair")
                        .slug("electrical-and-appliance-repair")
                        .categoryType("SERVICE")
                        .iconUrl("https://cdn.rently.lk/icons/electrical.svg")
                        .isActive(true)
                        .policyRules(Category.PolicyRules.builder()
                                .minKycTierForProvider(KycTier.TIER_2_NIC_SELFIE)
                                .minKycTierForCustomer(KycTier.TIER_1_PHONE_EMAIL)
                                .requiresMandatoryConditionPhotos(true)
                                .requiresFunctionalVideoTest(false)
                                .recommendedDepositPercentage(0.0)
                                .platformCommissionPercent(10.0)
                                .defaultTurnaroundBufferMinutes(30)
                                .build())
                        .attributeSchema(List.of(
                                new Category.AttributeFieldSchema("nvqCertified", "NVQ / CEB Certified", "BOOLEAN", null, false),
                                new Category.AttributeFieldSchema("emergencySameDay", "24/7 Emergency Callout", "BOOLEAN", null, false)
                        ))
                        .build(),

                Category.builder()
                        .name("Painting & Home Renovation")
                        .slug("painting-and-renovation")
                        .categoryType("SERVICE")
                        .iconUrl("https://cdn.rently.lk/icons/painting.svg")
                        .isActive(true)
                        .policyRules(Category.PolicyRules.builder()
                                .minKycTierForProvider(KycTier.TIER_2_NIC_SELFIE)
                                .minKycTierForCustomer(KycTier.TIER_1_PHONE_EMAIL)
                                .requiresMandatoryConditionPhotos(true)
                                .requiresFunctionalVideoTest(false)
                                .recommendedDepositPercentage(0.0)
                                .platformCommissionPercent(10.0)
                                .defaultTurnaroundBufferMinutes(60)
                                .build())
                        .attributeSchema(List.of(
                                new Category.AttributeFieldSchema("includesScaffolding", "Brings Own Ladders/Scaffolding", "BOOLEAN", null, true)
                        ))
                        .build(),

                Category.builder()
                        .name("Tree Cutting & Garden Maintenance")
                        .slug("tree-cutting-and-gardening")
                        .categoryType("SERVICE")
                        .iconUrl("https://cdn.rently.lk/icons/tree-cutting.svg")
                        .isActive(true)
                        .policyRules(Category.PolicyRules.builder()
                                .minKycTierForProvider(KycTier.TIER_2_NIC_SELFIE)
                                .minKycTierForCustomer(KycTier.TIER_1_PHONE_EMAIL)
                                .requiresMandatoryConditionPhotos(true)
                                .requiresFunctionalVideoTest(false)
                                .recommendedDepositPercentage(0.0)
                                .platformCommissionPercent(10.0)
                                .defaultTurnaroundBufferMinutes(60)
                                .build())
                        .attributeSchema(List.of(
                                new Category.AttributeFieldSchema("includesDebrisHaul", "Includes Branch & Debris Clearing", "BOOLEAN", null, true)
                        ))
                        .build()
        );

        for (Category cat : initialCategories) {
            Category existing = mongoTemplate.findOne(
                    new Query(Criteria.where("slug").is(cat.getSlug())), Category.class);
            if (existing == null) {
                cat.setCreatedAt(Instant.now());
                cat.setUpdatedAt(Instant.now());
                existing = mongoTemplate.save(cat);
                log.info("Seeded Category: {} ({})", existing.getName(), existing.getCategoryType());
            }
            map.put(existing.getSlug(), existing);
        }
        return map;
    }

    // ------------------------------------------------------------------------
    // 2. SEED TEST USERS (Customer, Individual Provider, Business Provider, Admin)
    // ------------------------------------------------------------------------
    private Map<String, User> seedTestUsersIfNeeded() {
        Map<String, User> map = new HashMap<>();

        // 2.1 Customer (Mirigama, Western Province)
        User customer = upsertUserByEmail(
                "customer@rently.lk",
                "+94771112233",
                "Password123!",
                new HashSet<>(Set.of(Role.CUSTOMER)),
                ActiveMode.CUSTOMER,
                UserStatus.ACTIVE,
                "NONE",
                User.UserProfile.builder()
                        .firstName("Kasun")
                        .lastName("Perera")
                        .displayName("Kasun Perera")
                        .bio("Homeowner & DIY enthusiast in Mirigama.")
                        .preferredLanguage("en")
                        .defaultLocation(User.DefaultLocation.builder()
                                .addressLine("No 18, Giriulla Road, Mirigama")
                                .city("Mirigama")
                                .district("Gampaha")
                                .coordinates(new GeoJsonPoint(80.1264, 7.2458))
                                .build())
                        .build(),
                User.TrustProfile.builder()
                        .kycTier(KycTier.TIER_2_NIC_SELFIE)
                        .emailVerified(true)
                        .phoneVerified(true)
                        .identityVerified(true)
                        .trustScore(92.5)
                        .completedBookingsCount(8)
                        .onTimeReturnRate(100.0)
                        .responseRate(98.0)
                        .strikes(0)
                        .isHighValueEligible(true)
                        .build(),
                null
        );
        map.put("customer", customer);

        // 2.2 Individual Item & Service Provider ("Rent Guy" — Gampaha / Mirigama)
        User provider = upsertUserByEmail(
                "provider@rently.lk",
                "+94772223344",
                "Password123!",
                new HashSet<>(Set.of(Role.CUSTOMER, Role.INDIVIDUAL_ITEM_PROVIDER, Role.SERVICE_PROVIDER)),
                ActiveMode.PROVIDER,
                UserStatus.ACTIVE,
                "ACTIVE",
                User.UserProfile.builder()
                        .firstName("Nuwan")
                        .lastName("Jayasinghe")
                        .displayName("Nuwan Tools & Electrical")
                        .bio("NVQ Level 4 Electrician & Power Tool Owner serving Gampaha, Mirigama, and Veyangoda.")
                        .preferredLanguage("en")
                        .defaultLocation(User.DefaultLocation.builder()
                                .addressLine("No 42, Kandy Road, Mirigama")
                                .city("Mirigama")
                                .district("Gampaha")
                                .coordinates(new GeoJsonPoint(80.1280, 7.2470))
                                .build())
                        .build(),
                User.TrustProfile.builder()
                        .kycTier(KycTier.TIER_3_PRO_CERTIFIED)
                        .emailVerified(true)
                        .phoneVerified(true)
                        .identityVerified(true)
                        .tradeLicenseVerified(true)
                        .trustScore(97.0)
                        .completedBookingsCount(42)
                        .onTimeReturnRate(100.0)
                        .responseRate(99.0)
                        .strikes(0)
                        .isHighValueEligible(true)
                        .build(),
                User.PayoutSettings.builder()
                        .bankName("Sampath Bank")
                        .branchCode("042")
                        .accountHolderName("N. Jayasinghe")
                        .accountNumberMasked("****4829")
                        .autoPayoutSchedule("DAILY")
                        .build()
        );
        map.put("provider", provider);

        // 2.3 Business Provider (Colombo & Nugegoda)
        User businessOwner = upsertUserByEmail(
                "business@rently.lk",
                "+94773334455",
                "Password123!",
                new HashSet<>(Set.of(Role.CUSTOMER, Role.BUSINESS_PROVIDER, Role.INDIVIDUAL_ITEM_PROVIDER, Role.SERVICE_PROVIDER)),
                ActiveMode.ORGANIZATION,
                UserStatus.ACTIVE,
                "ACTIVE",
                User.UserProfile.builder()
                        .firstName("Roshan")
                        .lastName("Wijeratne")
                        .displayName("Lanka Tool & Pro Services Hub")
                        .bio("Commercial equipment rental & home renovation team in Colombo and Gampaha.")
                        .preferredLanguage("en")
                        .defaultLocation(User.DefaultLocation.builder()
                                .addressLine("No 145, High Level Road, Nugegoda")
                                .city("Nugegoda")
                                .district("Colombo")
                                .coordinates(new GeoJsonPoint(79.8897, 6.8729))
                                .build())
                        .build(),
                User.TrustProfile.builder()
                        .kycTier(KycTier.TIER_3_PRO_CERTIFIED)
                        .emailVerified(true)
                        .phoneVerified(true)
                        .identityVerified(true)
                        .tradeLicenseVerified(true)
                        .trustScore(98.5)
                        .completedBookingsCount(115)
                        .onTimeReturnRate(100.0)
                        .responseRate(99.5)
                        .strikes(0)
                        .isHighValueEligible(true)
                        .build(),
                User.PayoutSettings.builder()
                        .bankName("Commercial Bank of Ceylon")
                        .branchCode("018")
                        .accountHolderName("Lanka Tool & Trade Hub Pvt Ltd")
                        .accountNumberMasked("****9012")
                        .autoPayoutSchedule("DAILY")
                        .build()
        );
        map.put("business", businessOwner);

        // 2.4 Super Admin + Moderator + Finance Officer (Colombo 02)
        User admin = upsertUserByEmail(
                "admin@rently.lk",
                "+94701455597",
                "Admin123!",
                new HashSet<>(Set.of(
                        Role.SUPER_ADMIN,
                        Role.TRUST_SAFETY_MODERATOR,
                        Role.FINANCE_ESCROW_OFFICER,
                        Role.CUSTOMER_SUPPORT_AGENT)),
                ActiveMode.ADMIN_STAFF,
                UserStatus.ACTIVE,
                "ACTIVE",
                User.UserProfile.builder()
                        .firstName("Viraj")
                        .lastName("Viduranga")
                        .displayName("Rently Platform Admin")
                        .bio("Platform Super Administrator & Trust/Escrow Operations.")
                        .preferredLanguage("en")
                        .defaultLocation(User.DefaultLocation.builder()
                                .addressLine("TRACE Expert City, Maradana, Colombo 10")
                                .city("Colombo")
                                .district("Colombo")
                                .coordinates(new GeoJsonPoint(79.8650, 6.9297))
                                .build())
                        .build(),
                User.TrustProfile.builder()
                        .kycTier(KycTier.TIER_3_PRO_CERTIFIED)
                        .emailVerified(true)
                        .phoneVerified(true)
                        .identityVerified(true)
                        .trustScore(100.0)
                        .completedBookingsCount(0)
                        .onTimeReturnRate(100.0)
                        .responseRate(100.0)
                        .strikes(0)
                        .isHighValueEligible(true)
                        .build(),
                null
        );
        map.put("admin", admin);

        return map;
    }

    private User upsertUserByEmail(
            String email,
            String phone,
            String rawPassword,
            Set<Role> roles,
            ActiveMode activeMode,
            UserStatus status,
            String providerStatus,
            User.UserProfile profile,
            User.TrustProfile trustProfile,
            User.PayoutSettings payoutSettings) {

        Optional<User> existingOpt = userRepository.findByEmailIgnoreCase(email);
        if (existingOpt.isPresent()) {
            return existingOpt.get();
        }

        User user = User.builder()
                .email(email)
                .phone(phone)
                .passwordHash(passwordEncoder.encode(rawPassword))
                .roles(roles)
                .activeMode(activeMode)
                .status(status)
                .providerStatus(providerStatus)
                .providerTermsAcceptedAt("ACTIVE".equals(providerStatus) ? Instant.now() : null)
                .profile(profile)
                .trustProfile(trustProfile)
                .payoutSettings(payoutSettings)
                .build();
        user.setCreatedAt(Instant.now());
        user.setUpdatedAt(Instant.now());
        User saved = userRepository.save(user);
        log.info("Seeded User: {} ({})", saved.getEmail(), saved.getRoles());
        return saved;
    }

    // ------------------------------------------------------------------------
    // 3. SEED ORGANIZATION FOR BUSINESS PROVIDER
    // ------------------------------------------------------------------------
    private Organization seedOrganizationIfNeeded(User businessOwner) {
        String slug = "lanka-tool-and-trade-hub";
        Organization existing = mongoTemplate.findOne(
                new Query(Criteria.where("slug").is(slug)), Organization.class);
        if (existing != null) {
            return existing;
        }

        String branch1Id = new ObjectId().toHexString();
        String branch2Id = new ObjectId().toHexString();

        Organization org = Organization.builder()
                .ownerUserId(businessOwner.getId())
                .name("Lanka Tool & Trade Hub Pvt Ltd")
                .slug(slug)
                .businessRegistrationNumber("PV-00284912")
                .taxIdentificationNumber("TIN-994120081")
                .logoUrl("https://cdn.rently.lk/orgs/lanka-tool-hub-logo.png")
                .branches(List.of(
                        Organization.Branch.builder()
                                .branchId(branch1Id)
                                .name("Nugegoda Main Showroom")
                                .phone("+94112824500")
                                .location(Organization.BranchLocation.builder()
                                        .address("No 145, High Level Road, Nugegoda")
                                        .city("Nugegoda")
                                        .geo(new GeoJsonPoint(79.8897, 6.8729))
                                        .build())
                                .build(),
                        Organization.Branch.builder()
                                .branchId(branch2Id)
                                .name("Gampaha Depot")
                                .phone("+94332228900")
                                .location(Organization.BranchLocation.builder()
                                        .address("No 88, Colombo Road, Gampaha")
                                        .city("Gampaha")
                                        .geo(new GeoJsonPoint(79.9951, 7.0897))
                                        .build())
                                .build()
                ))
                .status("ACTIVE")
                .build();
        org.setCreatedAt(Instant.now());
        org.setUpdatedAt(Instant.now());
        org = mongoTemplate.save(org);

        // Link owner as ORG_OWNER in organization_members
        OrganizationMember ownerMember = OrganizationMember.builder()
                .organizationId(org.getId())
                .userId(businessOwner.getId())
                .assignedBranchIds(List.of(branch1Id, branch2Id))
                .role(OrgRole.ORG_OWNER)
                .permissions(EnumSet.allOf(OrgPermission.class))
                .status("ACTIVE")
                .invitedByUserId(businessOwner.getId())
                .build();
        ownerMember.setCreatedAt(Instant.now());
        ownerMember.setUpdatedAt(Instant.now());
        mongoTemplate.save(ownerMember);

        log.info("Seeded Organization: {}", org.getName());
        return org;
    }

    // ------------------------------------------------------------------------
    // 4. SEED 6 SAMPLE POLYMORPHIC LISTINGS (3 ITEMS + 3 SERVICES IN SRI LANKA)
    // ------------------------------------------------------------------------
    private void seedSampleListingsAndAvailabilityIfNeeded(
            Map<String, Category> categories,
            Map<String, User> users,
            Organization businessOrg) {

        User provider = users.get("provider");
        User business = users.get("business");

        List<Listing> sampleListings = List.of(
                // ITEM 1: Bosch Cordless Impact Drill Kit (Mirigama)
                Listing.builder()
                        .listingType(ListingType.ITEM)
                        .providerUserId(provider.getId())
                        .categoryId(categories.get("tools-and-hardware").getId())
                        .title("Bosch GSB 18V-50 Cordless Impact Drill Kit (2 Batteries)")
                        .slug("bosch-gsb-18v-50-cordless-drill-mirigama")
                        .description("Heavy-duty brushless cordless impact drill with 2x 2.0Ah Li-Ion batteries, fast charger, and 25-piece masonry/wood/metal bit set. Ideal for home mounting, carpentry, and concrete wall drilling.")
                        .images(List.of(
                                Listing.ListingImage.builder()
                                        .url("https://images.unsplash.com/photo-1504148455328-c376907d081c?w=800")
                                        .caption("Front view — chuck and body in clean condition")
                                        .isBaselineConditionPhoto(true)
                                        .isPrimary(true)
                                        .build(),
                                Listing.ListingImage.builder()
                                        .url("https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800")
                                        .caption("Hard case with 2x 18V batteries and charger")
                                        .isBaselineConditionPhoto(true)
                                        .isPrimary(false)
                                        .build()
                        ))
                        .location(Listing.ListingLocation.builder()
                                .addressLine("No 42, Kandy Road, Mirigama")
                                .publicAreaLabel("Mirigama Town (Near Railway Station)")
                                .city("Mirigama")
                                .district("Gampaha")
                                .geo(new GeoJsonPoint(80.1280, 7.2470))
                                .build())
                        .pricing(Listing.Pricing.builder()
                                .currency("LKR")
                                .pricingModel(PricingModel.TIME_BASED_RENTAL)
                                .hourlyRate(400.0)
                                .dailyRate(1800.0)
                                .weeklyRate(9500.0)
                                .minRentalDurationHours(3)
                                .maxRentalDurationHours(336)
                                .securityDepositAmount(8000.0)
                                .depositClaimConditions("100% refunded upon return with intact chuck, both batteries, and charger.")
                                .lateFeePerHour(250.0)
                                .build())
                        .instantBookingEnabled(true)
                        .cancellationPolicy(CancellationPolicy.FLEXIBLE_2H)
                        .customAttributes(Map.of("powerSource", "Cordless Battery", "voltage", 18))
                        .itemDetails(Listing.ItemDetails.builder()
                                .brand("Bosch")
                                .modelNumber("GSB 18V-50")
                                .serialNumberMasked("****-8821")
                                .itemCondition("GOOD")
                                .replacementValue(48000.0)
                                .totalStockQuantity(2)
                                .availableStockQuantity(2)
                                .turnaroundBufferMinutes(60)
                                .includedAccessories(List.of("2x 18V 2.0Ah Batteries", "GAL 18V-20 Charger", "Hard Carrying Case", "25x Drill Bits"))
                                .usageSafetyInstructions("Wear safety goggles. Do not use impact hammer mode on ceramic bathroom tiles.")
                                .baselineConditionNotes("Light scuff on left rubber grip; motor and keyless chuck 100% functional.")
                                .fulfillmentOptions(Listing.FulfillmentOptions.builder()
                                        .selfPickupAllowed(true)
                                        .homeDeliveryAvailable(true)
                                        .customerArrangedDeliveryAllowed(true)
                                        .maxDeliveryRadiusKm(15.0)
                                        .deliveryFeeBase(350.0)
                                        .deliveryFeePerKm(60.0)
                                        .build())
                                .build())
                        .serviceDetails(null)
                        .reviewSummary(new Listing.ReviewSummary(4.9, 14))
                        .publicationStatus(PublicationStatus.PUBLISHED)
                        .build(),

                // ITEM 2: Kärcher High-Pressure Washer + Extension Ladder (Nugegoda / Colombo)
                Listing.builder()
                        .listingType(ListingType.ITEM)
                        .providerUserId(business.getId())
                        .organizationId(businessOrg.getId())
                        .branchId(businessOrg.getBranches().get(0).getBranchId())
                        .categoryId(categories.get("tools-and-hardware").getId())
                        .title("Kärcher K4 Full Control High-Pressure Washer (130 Bar)")
                        .slug("karcher-k4-high-pressure-washer-nugegoda")
                        .description("Professional 130-bar pressure washer for cleaning mossy interlocking paving blocks, roof tiles, boundary walls, and vehicles. Comes with 8m high-pressure hose and patio cleaner attachment.")
                        .images(List.of(
                                Listing.ListingImage.builder()
                                        .url("https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800")
                                        .caption("Kärcher K4 unit with Vario Power spray lance")
                                        .isBaselineConditionPhoto(true)
                                        .isPrimary(true)
                                        .build()
                        ))
                        .location(Listing.ListingLocation.builder()
                                .addressLine("No 145, High Level Road, Nugegoda")
                                .publicAreaLabel("Nugegoda Junction")
                                .city("Nugegoda")
                                .district("Colombo")
                                .geo(new GeoJsonPoint(79.8897, 6.8729))
                                .build())
                        .pricing(Listing.Pricing.builder()
                                .currency("LKR")
                                .pricingModel(PricingModel.TIME_BASED_RENTAL)
                                .hourlyRate(650.0)
                                .dailyRate(2800.0)
                                .weeklyRate(15000.0)
                                .minRentalDurationHours(4)
                                .maxRentalDurationHours(168)
                                .securityDepositAmount(15000.0)
                                .depositClaimConditions("Ensure continuous tap water flow before running pump to prevent dry-run seal damage.")
                                .lateFeePerHour(400.0)
                                .build())
                        .instantBookingEnabled(true)
                        .cancellationPolicy(CancellationPolicy.MODERATE_12H)
                        .customAttributes(Map.of("powerSource", "Corded Electric", "voltage", 230))
                        .itemDetails(Listing.ItemDetails.builder()
                                .brand("Kärcher")
                                .modelNumber("K4 Full Control")
                                .serialNumberMasked("****-4410")
                                .itemCondition("LIKE_NEW")
                                .replacementValue(95000.0)
                                .totalStockQuantity(3)
                                .availableStockQuantity(3)
                                .turnaroundBufferMinutes(60)
                                .includedAccessories(List.of("8m High-Pressure Hose", "Vario Power Lance", "Dirt Blaster Nozzle", "Inlet Water Filter"))
                                .usageSafetyInstructions("Always connect water supply hose and bleed air before switching motor ON.")
                                .baselineConditionNotes("Tested at 130 Bar pressure; zero hose leaks.")
                                .fulfillmentOptions(Listing.FulfillmentOptions.builder()
                                        .selfPickupAllowed(true)
                                        .homeDeliveryAvailable(true)
                                        .customerArrangedDeliveryAllowed(true)
                                        .maxDeliveryRadiusKm(20.0)
                                        .deliveryFeeBase(500.0)
                                        .deliveryFeePerKm(80.0)
                                        .build())
                                .build())
                        .serviceDetails(null)
                        .reviewSummary(new Listing.ReviewSummary(4.8, 29))
                        .publicationStatus(PublicationStatus.PUBLISHED)
                        .build(),

                // ITEM 3: Sony A7 IV Mirrorless Camera + 24-70mm f/2.8 GM Lens (Colombo / Gampaha)
                Listing.builder()
                        .listingType(ListingType.ITEM)
                        .providerUserId(business.getId())
                        .organizationId(businessOrg.getId())
                        .branchId(businessOrg.getBranches().get(1).getBranchId())
                        .categoryId(categories.get("cameras-and-electronics").getId())
                        .title("Sony Alpha A7 IV Full-Frame Camera + 24-70mm f/2.8 Lens Kit")
                        .slug("sony-a7-iv-24-70mm-kit-gampaha")
                        .description("33MP full-frame hybrid camera with 4K 60p 10-bit video, 2x NP-FZ100 batteries, 128GB V90 SD card, and padded weather-sealed Pelican hard case.")
                        .images(List.of(
                                Listing.ListingImage.builder()
                                        .url("https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800")
                                        .caption("Sony A7 IV body and clean front lens element")
                                        .isBaselineConditionPhoto(true)
                                        .isPrimary(true)
                                        .build()
                        ))
                        .location(Listing.ListingLocation.builder()
                                .addressLine("No 88, Colombo Road, Gampaha")
                                .publicAreaLabel("Gampaha Town")
                                .city("Gampaha")
                                .district("Gampaha")
                                .geo(new GeoJsonPoint(79.9951, 7.0897))
                                .build())
                        .pricing(Listing.Pricing.builder()
                                .currency("LKR")
                                .pricingModel(PricingModel.TIME_BASED_RENTAL)
                                .hourlyRate(null)
                                .dailyRate(6500.0)
                                .weeklyRate(38000.0)
                                .minRentalDurationHours(24)
                                .maxRentalDurationHours(336)
                                .securityDepositAmount(35000.0)
                                .depositClaimConditions("Requires Tier-2 NIC + Selfie verification. Sensor and front glass inspected at handover.")
                                .lateFeePerHour(800.0)
                                .build())
                        .instantBookingEnabled(false) // Requires provider approval for high-value camera gear
                        .cancellationPolicy(CancellationPolicy.STRICT_24H)
                        .customAttributes(Map.of("resolution", "33MP / 4K 60fps", "includesMemoryCard", true))
                        .itemDetails(Listing.ItemDetails.builder()
                                .brand("Sony")
                                .modelNumber("ILCE-7M4")
                                .serialNumberMasked("****-9920")
                                .itemCondition("LIKE_NEW")
                                .replacementValue(680000.0)
                                .totalStockQuantity(1)
                                .availableStockQuantity(1)
                                .turnaroundBufferMinutes(90)
                                .includedAccessories(List.of("FE 24-70mm Lens + UV Filter", "2x NP-FZ100 Batteries", "128GB SDXC Card", "Dual Charger", "Hard Case"))
                                .usageSafetyInstructions("Never change lenses in dusty or rainy outdoor environments.")
                                .baselineConditionNotes("Zero sensor dust or lens scratches; shutter count 8,400.")
                                .fulfillmentOptions(Listing.FulfillmentOptions.builder()
                                        .selfPickupAllowed(true)
                                        .homeDeliveryAvailable(false)
                                        .customerArrangedDeliveryAllowed(false)
                                        .build())
                                .build())
                        .serviceDetails(null)
                        .reviewSummary(new Listing.ReviewSummary(5.0, 19))
                        .publicationStatus(PublicationStatus.PUBLISHED)
                        .build(),

                // SERVICE 1: Certified Domestic Electrician & Appliance Fault Repair (Mirigama / Gampaha)
                Listing.builder()
                        .listingType(ListingType.SERVICE)
                        .providerUserId(provider.getId())
                        .categoryId(categories.get("electrical-and-appliance-repair").getId())
                        .title("NVQ Certified Electrician — Distribution Board, Wiring & Appliance Repair")
                        .slug("nvq-certified-electrician-mirigama-gampaha")
                        .description("Troubleshooting and fixing tripping RCCB/MCB breakers, ceiling fan installations, water pump motor capacitor replacements, LED lighting, and complete house wiring inspections.")
                        .images(List.of(
                                Listing.ListingImage.builder()
                                        .url("https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=800")
                                        .caption("Distribution board testing with Fluke multimeter")
                                        .isBaselineConditionPhoto(false)
                                        .isPrimary(true)
                                        .build()
                        ))
                        .location(Listing.ListingLocation.builder()
                                .addressLine("No 42, Kandy Road, Mirigama")
                                .publicAreaLabel("Mirigama & Gampaha Area")
                                .city("Mirigama")
                                .district("Gampaha")
                                .geo(new GeoJsonPoint(80.1280, 7.2470))
                                .build())
                        .pricing(Listing.Pricing.builder()
                                .currency("LKR")
                                .pricingModel(PricingModel.HYBRID_VISIT_PLUS_QUOTE)
                                .baseServiceFee(1500.0)
                                .perUnitRate(650.0)
                                .unitLabel("per point / switch outlet")
                                .securityDepositAmount(0.0)
                                .lateFeePerHour(0.0)
                                .build())
                        .instantBookingEnabled(true)
                        .cancellationPolicy(CancellationPolicy.FLEXIBLE_2H)
                        .customAttributes(Map.of("nvqCertified", true, "emergencySameDay", true))
                        .itemDetails(null)
                        .serviceDetails(Listing.ServiceDetails.builder()
                                .serviceMode("ON_SITE_CUSTOMER_LOCATION")
                                .serviceRadiusKm(20.0)
                                .scopeSummary("Includes diagnostic inspection, digital multimeter load test, and minor fault repair within first hour.")
                                .estimatedDurationMinutes(90)
                                .bufferMinutesAfterService(30)
                                .requiresCustomerTaskPhotos(true)
                                .requiresSiteInspectionFirst(false)
                                .siteInspectionFee(1500.0)
                                .bringsOwnToolsAndEquipment(true)
                                .materialsBillingPolicy("BILLED_ON_ACTUAL_RECEIPT")
                                .tradeCertifications(List.of("NVQ Level 4 Electrician (NAITA)", "CEB Domestic Wiring Safety Certificate"))
                                .workSampleUrls(List.of("https://images.unsplash.com/photo-1558402529-d2638a7023e9?w=800"))
                                .warrantyDaysOnWork(30)
                                .build())
                        .reviewSummary(new Listing.ReviewSummary(4.9, 31))
                        .publicationStatus(PublicationStatus.PUBLISHED)
                        .build(),

                // SERVICE 2: Safe Tree Cutting & Coconut/Overhanging Branch Removal (Gampaha / Mirigama / Veyangoda)
                Listing.builder()
                        .listingType(ListingType.SERVICE)
                        .providerUserId(provider.getId())
                        .categoryId(categories.get("tree-cutting-and-gardening").getId())
                        .title("Safe Tree Cutting, Hazardous Branch Trimming & Chainsaw Service")
                        .slug("safe-tree-cutting-branch-trimming-gampaha")
                        .description("Experienced rope-access tree climbers with Stihl petrol chainsaws. Safely lower branches overhanging roofs or power lines without property damage. Upload a photo of the tree for a locked digital quote.")
                        .images(List.of(
                                Listing.ListingImage.builder()
                                        .url("https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800")
                                        .caption("Rope-secured branch lowering & chainsaw trimming")
                                        .isBaselineConditionPhoto(false)
                                        .isPrimary(true)
                                        .build()
                        ))
                        .location(Listing.ListingLocation.builder()
                                .addressLine("No 42, Kandy Road, Mirigama")
                                .publicAreaLabel("Mirigama / Veyangoda / Gampaha")
                                .city("Mirigama")
                                .district("Gampaha")
                                .geo(new GeoJsonPoint(80.1255, 7.2440))
                                .build())
                        .pricing(Listing.Pricing.builder()
                                .currency("LKR")
                                .pricingModel(PricingModel.CUSTOM_QUOTE_REQUIRED)
                                .baseServiceFee(3500.0)
                                .perUnitRate(3500.0)
                                .unitLabel("per tree (depends on height & roof proximity)")
                                .securityDepositAmount(0.0)
                                .lateFeePerHour(0.0)
                                .build())
                        .instantBookingEnabled(false)
                        .cancellationPolicy(CancellationPolicy.MODERATE_12H)
                        .customAttributes(Map.of("includesDebrisHaul", true))
                        .itemDetails(null)
                        .serviceDetails(Listing.ServiceDetails.builder()
                                .serviceMode("ON_SITE_CUSTOMER_LOCATION")
                                .serviceRadiusKm(25.0)
                                .scopeSummary("Includes safety rope rigging, chainsaw cutting, and cutting trunk/branches into manageable logs.")
                                .estimatedDurationMinutes(180)
                                .bufferMinutesAfterService(60)
                                .requiresCustomerTaskPhotos(true)
                                .requiresSiteInspectionFirst(false)
                                .siteInspectionFee(0.0)
                                .bringsOwnToolsAndEquipment(true)
                                .materialsBillingPolicy("INCLUDED_IN_PRICE")
                                .tradeCertifications(List.of("High-Reach Rigging & Chainsaw Safety Trained"))
                                .workSampleUrls(List.of())
                                .warrantyDaysOnWork(0)
                                .build())
                        .reviewSummary(new Listing.ReviewSummary(4.8, 17))
                        .publicationStatus(PublicationStatus.PUBLISHED)
                        .build(),

                // SERVICE 3: Interior & Exterior Wall Painting + Damp Waterproofing (Colombo & Suburbs)
                Listing.builder()
                        .listingType(ListingType.SERVICE)
                        .providerUserId(business.getId())
                        .organizationId(businessOrg.getId())
                        .branchId(businessOrg.getBranches().get(0).getBranchId())
                        .categoryId(categories.get("painting-and-renovation").getId())
                        .title("Professional Room & House Painting Crew (Wall Putty, Primer & 2 Coats)")
                        .slug("professional-house-painting-crew-colombo")
                        .description("Clean, punctual painting team with dust-sheet furniture protection, crack filling, skim coat sanding, and 2 coats of Dulux / Nippon emulsion or Weathershield exterior paint.")
                        .images(List.of(
                                Listing.ListingImage.builder()
                                        .url("https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=800")
                                        .caption("Interior wall preparation and roller finish")
                                        .isBaselineConditionPhoto(false)
                                        .isPrimary(true)
                                        .build()
                        ))
                        .location(Listing.ListingLocation.builder()
                                .addressLine("No 145, High Level Road, Nugegoda")
                                .publicAreaLabel("Colombo & Nugegoda")
                                .city("Nugegoda")
                                .district("Colombo")
                                .geo(new GeoJsonPoint(79.8897, 6.8729))
                                .build())
                        .pricing(Listing.Pricing.builder()
                                .currency("LKR")
                                .pricingModel(PricingModel.PER_UNIT_RATE)
                                .baseServiceFee(8500.0)
                                .perUnitRate(45.0)
                                .unitLabel("per sq.ft (labor only; or full package quote)")
                                .securityDepositAmount(0.0)
                                .lateFeePerHour(0.0)
                                .build())
                        .instantBookingEnabled(false)
                        .cancellationPolicy(CancellationPolicy.MODERATE_12H)
                        .customAttributes(Map.of("includesScaffolding", true))
                        .itemDetails(null)
                        .serviceDetails(Listing.ServiceDetails.builder()
                                .serviceMode("ON_SITE_CUSTOMER_LOCATION")
                                .serviceRadiusKm(30.0)
                                .scopeSummary("Furniture masking, wall scraping, 2 coats finish, and full post-job floor cleanup.")
                                .estimatedDurationMinutes(480)
                                .bufferMinutesAfterService(60)
                                .requiresCustomerTaskPhotos(true)
                                .requiresSiteInspectionFirst(true)
                                .siteInspectionFee(0.0)
                                .bringsOwnToolsAndEquipment(true)
                                .materialsBillingPolicy("BILLED_ON_ACTUAL_RECEIPT")
                                .tradeCertifications(List.of("Dulux Certified Painter Partner", "CIDA Registered Contractor"))
                                .workSampleUrls(List.of())
                                .warrantyDaysOnWork(180)
                                .build())
                        .reviewSummary(new Listing.ReviewSummary(4.9, 44))
                        .publicationStatus(PublicationStatus.PUBLISHED)
                        .build()
        );

        for (Listing item : sampleListings) {
            Listing existing = mongoTemplate.findOne(
                    new Query(Criteria.where("slug").is(item.getSlug())), Listing.class);
            if (existing == null) {
                item.validatePolymorphicIntegrity();
                item.setCreatedAt(Instant.now());
                item.setUpdatedAt(Instant.now());
                mongoTemplate.save(item);
                log.info("Seeded {} Listing: {}", item.getListingType(), item.getTitle());
            }
        }

        // Seed Default Weekly Availability Rules for both Providers
        seedDefaultWeeklyAvailabilityRule(provider.getId(), null);
        seedDefaultWeeklyAvailabilityRule(business.getId(), businessOrg.getId());
    }

    private void seedDefaultWeeklyAvailabilityRule(String providerUserId, String organizationId) {
        Query q = new Query(Criteria.where("providerUserId").is(providerUserId).and("listingId").is(null));
        if (mongoTemplate.exists(q, AvailabilityRule.class)) {
            return;
        }

        List<AvailabilityRule.DaySchedule> week = new ArrayList<>();
        for (int day = 0; day <= 6; day++) {
            week.add(AvailabilityRule.DaySchedule.builder()
                    .dayOfWeek(day)
                    .isOpen(true)
                    .slots(List.of(new AvailabilityRule.TimeSlot("07:30", "19:30")))
                    .build());
        }

        AvailabilityRule rule = AvailabilityRule.builder()
                .providerUserId(providerUserId)
                .organizationId(organizationId)
                .listingId(null)
                .timezone("Asia/Colombo")
                .unifiedCalendarSync(true)
                .weeklySchedule(week)
                .minAdvanceNoticeMinutes(60)
                .maxAdvanceBookingDays(90)
                .updatedAt(Instant.now())
                .build();
        mongoTemplate.save(rule);
    }
}

