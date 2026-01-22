--
-- PostgreSQL database dump
--

\restrict HJpShrYjMdhGbfYWSsaNh8rfVjavAfbJ7Oq9Ec0VNbzTJPEExsJKCHronN6eNA6

-- Dumped from database version 16.10
-- Dumped by pg_dump version 16.10

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: admin_roles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.admin_roles (
    id integer NOT NULL,
    name character varying(50) NOT NULL,
    display_name character varying(100) NOT NULL,
    description text,
    permissions text[] DEFAULT '{}'::text[] NOT NULL,
    is_system boolean DEFAULT false,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


--
-- Name: admin_roles_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.admin_roles_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: admin_roles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.admin_roles_id_seq OWNED BY public.admin_roles.id;


--
-- Name: admin_user_roles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.admin_user_roles (
    id integer NOT NULL,
    user_id character varying NOT NULL,
    admin_role_id integer NOT NULL,
    assigned_at timestamp without time zone DEFAULT now(),
    assigned_by character varying
);


--
-- Name: admin_user_roles_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.admin_user_roles_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: admin_user_roles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.admin_user_roles_id_seq OWNED BY public.admin_user_roles.id;


--
-- Name: billing_settings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.billing_settings (
    id integer NOT NULL,
    setting_key character varying(100) NOT NULL,
    setting_value numeric NOT NULL,
    setting_label character varying(255),
    setting_description text,
    is_active boolean DEFAULT true,
    updated_by character varying,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


--
-- Name: billing_settings_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.billing_settings_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: billing_settings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.billing_settings_id_seq OWNED BY public.billing_settings.id;


--
-- Name: bills; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.bills (
    id integer NOT NULL,
    lead_id integer NOT NULL,
    provider_id integer NOT NULL,
    customer_id character varying NOT NULL,
    partner_amount numeric NOT NULL,
    service_charge_percent numeric DEFAULT '5'::numeric,
    service_charge_amount numeric,
    total_amount numeric,
    description text,
    items_json text,
    status text DEFAULT 'pending'::text NOT NULL,
    approved_by character varying,
    approved_at timestamp without time zone,
    sent_to_customer_at timestamp without time zone,
    paid_at timestamp without time zone,
    payment_method text,
    payment_reference text,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    processing_fee numeric DEFAULT '0'::numeric,
    razorpay_order_id character varying(100),
    razorpay_payment_id character varying(100),
    razorpay_signature character varying(255)
);


--
-- Name: bills_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.bills_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: bills_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.bills_id_seq OWNED BY public.bills.id;


--
-- Name: cart_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.cart_items (
    id integer NOT NULL,
    user_id character varying NOT NULL,
    product_id integer NOT NULL,
    quantity integer DEFAULT 1 NOT NULL,
    created_at timestamp without time zone DEFAULT now()
);


--
-- Name: cart_items_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.cart_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: cart_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.cart_items_id_seq OWNED BY public.cart_items.id;


--
-- Name: conversations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.conversations (
    id integer NOT NULL,
    customer_id character varying NOT NULL,
    provider_id integer NOT NULL,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


--
-- Name: conversations_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.conversations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: conversations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.conversations_id_seq OWNED BY public.conversations.id;


--
-- Name: nvrs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.nvrs (
    id integer NOT NULL,
    serial_number character varying NOT NULL,
    brand character varying NOT NULL,
    model character varying,
    customer_id character varying NOT NULL,
    provider_id integer NOT NULL,
    installed_at timestamp without time zone,
    notes text,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


--
-- Name: dvrs_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.dvrs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: dvrs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.dvrs_id_seq OWNED BY public.nvrs.id;


--
-- Name: labourers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.labourers (
    id integer NOT NULL,
    provider_id integer NOT NULL,
    full_name character varying(255) NOT NULL,
    aadhaar_number character varying(12),
    aadhaar_file_url text,
    aadhaar_file_name character varying(255),
    status text DEFAULT 'pending'::text NOT NULL,
    admin_notes text,
    reviewed_by character varying,
    reviewed_at timestamp without time zone,
    submitted_at timestamp without time zone DEFAULT now(),
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


--
-- Name: labourers_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.labourers_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: labourers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.labourers_id_seq OWNED BY public.labourers.id;


--
-- Name: lead_activities; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.lead_activities (
    id integer NOT NULL,
    lead_id integer NOT NULL,
    user_id character varying NOT NULL,
    activity_type text NOT NULL,
    previous_value text,
    new_value text,
    notes text,
    is_internal boolean DEFAULT false,
    created_at timestamp without time zone DEFAULT now()
);


--
-- Name: lead_activities_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.lead_activities_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: lead_activities_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.lead_activities_id_seq OWNED BY public.lead_activities.id;


--
-- Name: leads; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.leads (
    id integer NOT NULL,
    customer_id character varying NOT NULL,
    provider_id integer,
    status text DEFAULT 'new'::text NOT NULL,
    description text NOT NULL,
    created_at timestamp without time zone DEFAULT now(),
    source text DEFAULT 'web'::text,
    assigned_at timestamp without time zone,
    reassigned_at timestamp without time zone,
    reassignment_reason text,
    previous_provider_id integer,
    priority text DEFAULT 'normal'::text NOT NULL,
    site_visit_scheduled_at timestamp without time zone,
    site_visit_completed_at timestamp without time zone,
    estimated_completion_date timestamp without time zone,
    actual_completion_date timestamp without time zone,
    quotation_amount numeric,
    quotation_notes text,
    quotation_sent_at timestamp without time zone,
    quotation_approved_at timestamp without time zone,
    payment_amount numeric,
    payment_method text,
    payment_collected_at timestamp without time zone,
    satisfaction_code character varying(6),
    satisfaction_code_sent_at timestamp without time zone,
    satisfaction_code_verified_at timestamp without time zone,
    customer_rating integer,
    customer_feedback text,
    closed_at timestamp without time zone,
    updated_at timestamp without time zone DEFAULT now()
);


--
-- Name: leads_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.leads_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: leads_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.leads_id_seq OWNED BY public.leads.id;


--
-- Name: messages; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.messages (
    id integer NOT NULL,
    conversation_id integer NOT NULL,
    sender_id character varying NOT NULL,
    content text NOT NULL,
    is_read boolean DEFAULT false,
    created_at timestamp without time zone DEFAULT now()
);


--
-- Name: messages_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.messages_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: messages_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.messages_id_seq OWNED BY public.messages.id;


--
-- Name: notifications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.notifications (
    id integer NOT NULL,
    user_id character varying(255) NOT NULL,
    type character varying(100) NOT NULL,
    entity_type character varying(100),
    entity_id integer,
    title character varying(255) NOT NULL,
    message text,
    is_read boolean DEFAULT false,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    read_at timestamp without time zone
);


--
-- Name: notifications_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.notifications_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: notifications_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.notifications_id_seq OWNED BY public.notifications.id;


--
-- Name: nvr_issues; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.nvr_issues (
    id integer NOT NULL,
    nvr_id integer,
    provider_id integer,
    customer_id character varying(255),
    external_message_id character varying(255),
    serial_number character varying(255),
    incident_type character varying(255) NOT NULL,
    severity character varying(50) DEFAULT 'medium'::character varying NOT NULL,
    occurred_at timestamp without time zone,
    reported_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    summary text NOT NULL,
    description text,
    raw_email_subject text,
    raw_email_body text,
    sender_email character varying(255),
    status character varying(50) DEFAULT 'open'::character varying NOT NULL,
    resolved_at timestamp without time zone,
    resolution_notes text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- Name: nvr_issues_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.nvr_issues_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: nvr_issues_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.nvr_issues_id_seq OWNED BY public.nvr_issues.id;


--
-- Name: order_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.order_items (
    id integer NOT NULL,
    order_id integer NOT NULL,
    product_id integer NOT NULL,
    quantity integer NOT NULL
);


--
-- Name: order_items_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.order_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: order_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.order_items_id_seq OWNED BY public.order_items.id;


--
-- Name: orders; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.orders (
    id integer NOT NULL,
    user_id character varying NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    total numeric NOT NULL,
    created_at timestamp without time zone DEFAULT now(),
    user_type text DEFAULT 'customer'::text,
    payment_method text,
    payment_status text DEFAULT 'pending'::text,
    ccavenue_order_id text,
    ccavenue_tracking_id text,
    ccavenue_bank_ref_no text,
    billing_name text,
    billing_email text,
    billing_phone text,
    billing_address text,
    billing_city text,
    billing_state text,
    billing_zip text
);


--
-- Name: orders_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.orders_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: orders_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.orders_id_seq OWNED BY public.orders.id;


--
-- Name: partner_subscriptions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.partner_subscriptions (
    id integer NOT NULL,
    provider_id integer NOT NULL,
    plan_id integer NOT NULL,
    start_date timestamp without time zone DEFAULT now(),
    end_date timestamp without time zone NOT NULL,
    status text DEFAULT 'active'::text NOT NULL,
    auto_renew boolean DEFAULT false,
    payment_reference text,
    cancelled_at timestamp without time zone,
    cancellation_reason text,
    created_at timestamp without time zone DEFAULT now()
);


--
-- Name: partner_subscriptions_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.partner_subscriptions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: partner_subscriptions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.partner_subscriptions_id_seq OWNED BY public.partner_subscriptions.id;


--
-- Name: payout_requests; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payout_requests (
    id integer NOT NULL,
    wallet_id integer NOT NULL,
    provider_id integer NOT NULL,
    amount numeric NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    bank_account_name text,
    bank_account_number text,
    bank_ifsc text,
    upi_id text,
    payment_method text,
    processed_by character varying,
    processed_at timestamp without time zone,
    transaction_reference text,
    rejection_reason text,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


--
-- Name: payout_requests_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.payout_requests_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: payout_requests_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.payout_requests_id_seq OWNED BY public.payout_requests.id;


--
-- Name: product_brands; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.product_brands (
    id integer NOT NULL,
    name text NOT NULL,
    is_active boolean DEFAULT true
);


--
-- Name: product_brands_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.product_brands_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: product_brands_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.product_brands_id_seq OWNED BY public.product_brands.id;


--
-- Name: product_categories; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.product_categories (
    id integer NOT NULL,
    name text NOT NULL,
    is_active boolean DEFAULT true
);


--
-- Name: product_categories_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.product_categories_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: product_categories_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.product_categories_id_seq OWNED BY public.product_categories.id;


--
-- Name: products; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.products (
    id integer NOT NULL,
    name text NOT NULL,
    description text,
    image_url text,
    brand text,
    category text,
    customer_price numeric,
    partner_price numeric,
    in_stock boolean DEFAULT true
);


--
-- Name: products_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.products_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: products_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.products_id_seq OWNED BY public.products.id;


--
-- Name: provider_reviews; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.provider_reviews (
    id integer NOT NULL,
    provider_id integer NOT NULL,
    customer_id character varying NOT NULL,
    rating integer NOT NULL,
    comment text,
    created_at timestamp without time zone DEFAULT now()
);


--
-- Name: provider_reviews_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.provider_reviews_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: provider_reviews_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.provider_reviews_id_seq OWNED BY public.provider_reviews.id;


--
-- Name: providers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.providers (
    id integer NOT NULL,
    user_id character varying NOT NULL,
    bio text,
    rating numeric DEFAULT '0'::numeric,
    is_available boolean DEFAULT true,
    subscription_active boolean DEFAULT false,
    shop_name text,
    shop_address text,
    shop_district character varying,
    shop_city character varying,
    shop_pin_code character varying,
    shop_contact character varying,
    shop_photo text,
    request_types text[],
    service_types text[],
    owner_name character varying,
    is_verified boolean DEFAULT false,
    gst_number character varying(15)
);


--
-- Name: providers_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.providers_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: providers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.providers_id_seq OWNED BY public.providers.id;


--
-- Name: push_subscriptions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.push_subscriptions (
    id integer NOT NULL,
    user_id character varying NOT NULL,
    endpoint text NOT NULL,
    p256dh text NOT NULL,
    auth text NOT NULL,
    created_at timestamp without time zone DEFAULT now()
);


--
-- Name: push_subscriptions_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.push_subscriptions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: push_subscriptions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.push_subscriptions_id_seq OWNED BY public.push_subscriptions.id;


--
-- Name: quotation_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.quotation_items (
    id integer NOT NULL,
    quotation_id integer NOT NULL,
    description text NOT NULL,
    quantity integer DEFAULT 1 NOT NULL,
    unit character varying(20) DEFAULT 'nos'::character varying,
    unit_price numeric NOT NULL,
    amount numeric NOT NULL,
    sort_order integer DEFAULT 0
);


--
-- Name: quotation_items_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.quotation_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: quotation_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.quotation_items_id_seq OWNED BY public.quotation_items.id;


--
-- Name: quotations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.quotations (
    id integer NOT NULL,
    provider_id integer NOT NULL,
    lead_id integer,
    quotation_number character varying(20) NOT NULL,
    customer_type text DEFAULT 'external'::text NOT NULL,
    customer_name character varying(255) NOT NULL,
    customer_phone character varying(20),
    customer_email character varying(255),
    customer_address text,
    project_description text,
    status text DEFAULT 'draft'::text NOT NULL,
    subtotal numeric DEFAULT 0 NOT NULL,
    tax_rate numeric DEFAULT 18,
    tax_amount numeric DEFAULT 0,
    discount_amount numeric DEFAULT 0,
    total_amount numeric DEFAULT 0 NOT NULL,
    valid_until timestamp without time zone,
    notes text,
    terms_and_conditions text,
    sent_at timestamp without time zone,
    approved_at timestamp without time zone,
    rejected_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


--
-- Name: quotations_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.quotations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: quotations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.quotations_id_seq OWNED BY public.quotations.id;


--
-- Name: services; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.services (
    id integer NOT NULL,
    provider_id integer NOT NULL,
    name text NOT NULL,
    description text,
    price numeric NOT NULL,
    category text NOT NULL
);


--
-- Name: services_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.services_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: services_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.services_id_seq OWNED BY public.services.id;


--
-- Name: sessions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sessions (
    sid character varying NOT NULL,
    sess jsonb NOT NULL,
    expire timestamp without time zone NOT NULL
);


--
-- Name: subscription_plans; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.subscription_plans (
    id integer NOT NULL,
    name text NOT NULL,
    description text,
    price_inr numeric NOT NULL,
    billing_period text DEFAULT 'monthly'::text NOT NULL,
    duration_days integer DEFAULT 30 NOT NULL,
    lead_limit integer,
    message_access boolean DEFAULT true,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT now()
);


--
-- Name: subscription_plans_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.subscription_plans_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: subscription_plans_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.subscription_plans_id_seq OWNED BY public.subscription_plans.id;


--
-- Name: system_settings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.system_settings (
    id integer NOT NULL,
    category character varying(50) NOT NULL,
    setting_key character varying(100) NOT NULL,
    setting_value text,
    setting_label character varying(255),
    setting_description text,
    is_encrypted boolean DEFAULT false,
    is_active boolean DEFAULT true,
    updated_by character varying,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


--
-- Name: system_settings_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.system_settings_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: system_settings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.system_settings_id_seq OWNED BY public.system_settings.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    email character varying,
    first_name character varying,
    last_name character varying,
    username character varying,
    role text DEFAULT 'customer'::text NOT NULL,
    profile_image_url character varying,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    phone_number character varying,
    otp character varying,
    otp_expires_at timestamp without time zone,
    full_name character varying,
    dob character varying,
    address text,
    district character varying,
    city character varying,
    pin_code character varying,
    is_registered text DEFAULT 'false'::text,
    referred_by_provider_id text
);


--
-- Name: wallet_transactions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.wallet_transactions (
    id integer NOT NULL,
    wallet_id integer NOT NULL,
    bill_id integer,
    payout_request_id integer,
    type text NOT NULL,
    amount numeric NOT NULL,
    description text,
    balance_after numeric,
    created_at timestamp without time zone DEFAULT now()
);


--
-- Name: wallet_transactions_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.wallet_transactions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: wallet_transactions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.wallet_transactions_id_seq OWNED BY public.wallet_transactions.id;


--
-- Name: wallets; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.wallets (
    id integer NOT NULL,
    provider_id integer NOT NULL,
    balance numeric DEFAULT '0'::numeric NOT NULL,
    pending_balance numeric DEFAULT '0'::numeric,
    total_earnings numeric DEFAULT '0'::numeric,
    total_withdrawn numeric DEFAULT '0'::numeric,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


--
-- Name: wallets_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.wallets_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: wallets_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.wallets_id_seq OWNED BY public.wallets.id;


--
-- Name: admin_roles id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admin_roles ALTER COLUMN id SET DEFAULT nextval('public.admin_roles_id_seq'::regclass);


--
-- Name: admin_user_roles id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admin_user_roles ALTER COLUMN id SET DEFAULT nextval('public.admin_user_roles_id_seq'::regclass);


--
-- Name: billing_settings id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.billing_settings ALTER COLUMN id SET DEFAULT nextval('public.billing_settings_id_seq'::regclass);


--
-- Name: bills id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bills ALTER COLUMN id SET DEFAULT nextval('public.bills_id_seq'::regclass);


--
-- Name: cart_items id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cart_items ALTER COLUMN id SET DEFAULT nextval('public.cart_items_id_seq'::regclass);


--
-- Name: conversations id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.conversations ALTER COLUMN id SET DEFAULT nextval('public.conversations_id_seq'::regclass);


--
-- Name: labourers id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.labourers ALTER COLUMN id SET DEFAULT nextval('public.labourers_id_seq'::regclass);


--
-- Name: lead_activities id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lead_activities ALTER COLUMN id SET DEFAULT nextval('public.lead_activities_id_seq'::regclass);


--
-- Name: leads id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.leads ALTER COLUMN id SET DEFAULT nextval('public.leads_id_seq'::regclass);


--
-- Name: messages id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.messages ALTER COLUMN id SET DEFAULT nextval('public.messages_id_seq'::regclass);


--
-- Name: notifications id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications ALTER COLUMN id SET DEFAULT nextval('public.notifications_id_seq'::regclass);


--
-- Name: nvr_issues id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nvr_issues ALTER COLUMN id SET DEFAULT nextval('public.nvr_issues_id_seq'::regclass);


--
-- Name: nvrs id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nvrs ALTER COLUMN id SET DEFAULT nextval('public.dvrs_id_seq'::regclass);


--
-- Name: order_items id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items ALTER COLUMN id SET DEFAULT nextval('public.order_items_id_seq'::regclass);


--
-- Name: orders id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders ALTER COLUMN id SET DEFAULT nextval('public.orders_id_seq'::regclass);


--
-- Name: partner_subscriptions id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.partner_subscriptions ALTER COLUMN id SET DEFAULT nextval('public.partner_subscriptions_id_seq'::regclass);


--
-- Name: payout_requests id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payout_requests ALTER COLUMN id SET DEFAULT nextval('public.payout_requests_id_seq'::regclass);


--
-- Name: product_brands id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product_brands ALTER COLUMN id SET DEFAULT nextval('public.product_brands_id_seq'::regclass);


--
-- Name: product_categories id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product_categories ALTER COLUMN id SET DEFAULT nextval('public.product_categories_id_seq'::regclass);


--
-- Name: products id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products ALTER COLUMN id SET DEFAULT nextval('public.products_id_seq'::regclass);


--
-- Name: provider_reviews id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.provider_reviews ALTER COLUMN id SET DEFAULT nextval('public.provider_reviews_id_seq'::regclass);


--
-- Name: providers id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.providers ALTER COLUMN id SET DEFAULT nextval('public.providers_id_seq'::regclass);


--
-- Name: push_subscriptions id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.push_subscriptions ALTER COLUMN id SET DEFAULT nextval('public.push_subscriptions_id_seq'::regclass);


--
-- Name: quotation_items id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quotation_items ALTER COLUMN id SET DEFAULT nextval('public.quotation_items_id_seq'::regclass);


--
-- Name: quotations id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quotations ALTER COLUMN id SET DEFAULT nextval('public.quotations_id_seq'::regclass);


--
-- Name: services id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.services ALTER COLUMN id SET DEFAULT nextval('public.services_id_seq'::regclass);


--
-- Name: subscription_plans id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.subscription_plans ALTER COLUMN id SET DEFAULT nextval('public.subscription_plans_id_seq'::regclass);


--
-- Name: system_settings id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.system_settings ALTER COLUMN id SET DEFAULT nextval('public.system_settings_id_seq'::regclass);


--
-- Name: wallet_transactions id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wallet_transactions ALTER COLUMN id SET DEFAULT nextval('public.wallet_transactions_id_seq'::regclass);


--
-- Name: wallets id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wallets ALTER COLUMN id SET DEFAULT nextval('public.wallets_id_seq'::regclass);


--
-- Data for Name: admin_roles; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.admin_roles (id, name, display_name, description, permissions, is_system, created_at, updated_at) FROM stdin;
1	super_admin	Super Admin	Full access to all admin features including role management	{dashboard:view,customers:view,customers:manage,partners:view,partners:manage,products:view,products:manage,orders:view,orders:manage,leads:view,leads:manage,leads:assign,billing:view,billing:manage,nvrs:view,nvrs:manage,nvr_issues:view,nvr_issues:manage,workers:view,workers:manage,plans:view,plans:manage,settings:view,settings:manage,roles:view,roles:manage}	t	2026-01-12 16:52:39.931405	2026-01-12 16:52:39.931405
2	operations_admin	Operations Admin	Manage leads, orders, and day-to-day operations	{dashboard:view,customers:view,partners:view,products:view,orders:view,orders:manage,leads:view,leads:manage,leads:assign,billing:view,nvrs:view,nvr_issues:view,nvr_issues:manage,workers:view}	t	2026-01-12 16:52:39.931405	2026-01-12 16:52:39.931405
3	support_admin	Support Admin	View-only access with ability to view customer and partner details	{dashboard:view,customers:view,partners:view,products:view,orders:view,leads:view,billing:view,nvrs:view,nvr_issues:view,workers:view}	t	2026-01-12 16:52:39.931405	2026-01-12 16:52:39.931405
4	product_admin	Product Admin	Manage products and catalog only	{dashboard:view,products:view,products:manage}	t	2026-01-12 16:52:39.931405	2026-01-12 16:52:39.931405
\.


--
-- Data for Name: admin_user_roles; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.admin_user_roles (id, user_id, admin_role_id, assigned_at, assigned_by) FROM stdin;
1	40226fb8-6057-441d-800a-1d05ec0fd064	1	2026-01-12 16:52:50.927341	\N
\.


--
-- Data for Name: billing_settings; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.billing_settings (id, setting_key, setting_value, setting_label, setting_description, is_active, updated_by, created_at, updated_at) FROM stdin;
1	service_charge_percent	5	Service Charge (%)	Percentage fee charged on partner amount	t	\N	2026-01-12 09:54:39.455163	2026-01-12 09:54:39.455163
2	processing_fee	100	Processing Fee (₹)	Fixed processing fee added to bill	t	40226fb8-6057-441d-800a-1d05ec0fd064	2026-01-12 09:54:39.455163	2026-01-12 12:39:37.897
\.


--
-- Data for Name: bills; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.bills (id, lead_id, provider_id, customer_id, partner_amount, service_charge_percent, service_charge_amount, total_amount, description, items_json, status, approved_by, approved_at, sent_to_customer_at, paid_at, payment_method, payment_reference, created_at, updated_at, processing_fee, razorpay_order_id, razorpay_payment_id, razorpay_signature) FROM stdin;
1	2	2	39266a6e-f373-4766-adfc-48f4cd3295ec	7000	5	350	7450	\N	\N	paid	40226fb8-6057-441d-800a-1d05ec0fd064	2026-01-12 12:39:44.89	2026-01-12 12:39:50.067	2026-01-12 13:48:16.033	cash	Cash collected by provider	2026-01-12 12:33:25.440863	2026-01-12 13:48:16.033	100	\N	\N	\N
\.


--
-- Data for Name: cart_items; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.cart_items (id, user_id, product_id, quantity, created_at) FROM stdin;
\.


--
-- Data for Name: conversations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.conversations (id, customer_id, provider_id, created_at, updated_at) FROM stdin;
1	39266a6e-f373-4766-adfc-48f4cd3295ec	2	2026-01-03 17:06:26.391178	2026-01-03 17:20:49.524
\.


--
-- Data for Name: labourers; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.labourers (id, provider_id, full_name, aadhaar_number, aadhaar_file_url, aadhaar_file_name, status, admin_notes, reviewed_by, reviewed_at, submitted_at, created_at, updated_at) FROM stdin;
1	2	Karthick	652203658279	aadhaar-98c05258-7a35-444b-b7ea-904485997798-1768226884339-667208822.png	image (39).png	approved	\N	40226fb8-6057-441d-800a-1d05ec0fd064	2026-01-12 14:09:24.981	2026-01-12 14:08:06.956419	2026-01-12 14:08:06.956419	2026-01-12 14:09:24.981
\.


--
-- Data for Name: lead_activities; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.lead_activities (id, lead_id, user_id, activity_type, previous_value, new_value, notes, is_internal, created_at) FROM stdin;
1	3	98c05258-7a35-444b-b7ea-904485997798	site_visit_scheduled	\N	2026-01-13T15:20	Our employee will visit	f	2026-01-12 08:49:27.92863
2	3	98c05258-7a35-444b-b7ea-904485997798	site_visit_completed	\N	\N		f	2026-01-12 11:00:12.95124
3	3	98c05258-7a35-444b-b7ea-904485997798	quotation_sent	\N	600	tet	f	2026-01-12 11:00:40.149517
4	3	39266a6e-f373-4766-adfc-48f4cd3295ec	quotation_approved	\N	\N	\N	f	2026-01-12 11:10:39.914405
5	3	98c05258-7a35-444b-b7ea-904485997798	work_started	\N	\N	\N	f	2026-01-12 11:11:17.245059
6	3	98c05258-7a35-444b-b7ea-904485997798	work_completed	\N	\N		f	2026-01-12 11:11:26.705891
7	3	98c05258-7a35-444b-b7ea-904485997798	payment_requested	\N	600	\N	f	2026-01-12 11:17:56.107284
8	3	98c05258-7a35-444b-b7ea-904485997798	payment_collected	\N	upi	\N	f	2026-01-12 11:21:03.502003
9	3	98c05258-7a35-444b-b7ea-904485997798	satisfaction_code_sent	\N	\N	Satisfaction code sent to customer via WhatsApp	f	2026-01-12 11:21:14.387661
10	3	98c05258-7a35-444b-b7ea-904485997798	satisfaction_code_sent	\N	\N	Satisfaction code sent to customer via WhatsApp	f	2026-01-12 11:42:54.397369
11	3	98c05258-7a35-444b-b7ea-904485997798	lead_closed	\N	\N	Customer rating: 5. Feedback: None	f	2026-01-12 11:43:12.511473
12	2	98c05258-7a35-444b-b7ea-904485997798	work_completed	\N	\N		f	2026-01-12 12:32:49.791332
13	2	39266a6e-f373-4766-adfc-48f4cd3295ec	customer_rating	\N	\N	Rating: 4/5. Feedback: None	f	2026-01-12 12:33:52.811352
\.


--
-- Data for Name: leads; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.leads (id, customer_id, provider_id, status, description, created_at, source, assigned_at, reassigned_at, reassignment_reason, previous_provider_id, priority, site_visit_scheduled_at, site_visit_completed_at, estimated_completion_date, actual_completion_date, quotation_amount, quotation_notes, quotation_sent_at, quotation_approved_at, payment_amount, payment_method, payment_collected_at, satisfaction_code, satisfaction_code_sent_at, satisfaction_code_verified_at, customer_rating, customer_feedback, closed_at, updated_at) FROM stdin;
1	39266a6e-f373-4766-adfc-48f4cd3295ec	2	work_in_progress	I need to install for my house	2026-01-02 10:04:47.652735	call	2026-01-02 10:04:47.651	\N	\N	\N	normal	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-01-12 06:48:34.393032
3	39266a6e-f373-4766-adfc-48f4cd3295ec	2	closed	MY NVR Is facing the Issue	2026-01-12 08:34:33.503716	call	2026-01-12 08:34:33.502	\N	\N	\N	normal	2026-01-13 15:20:00	2026-01-12 11:00:12.936	\N	2026-01-12 11:11:26.689	600	tet	2026-01-12 11:00:40.143	2026-01-12 11:10:39.9	600	upi	2026-01-12 11:21:03.494	882643	2026-01-12 11:42:52.147	2026-01-12 11:43:12.489	5		2026-01-12 11:43:12.489	2026-01-12 11:43:12.489
2	39266a6e-f373-4766-adfc-48f4cd3295ec	2	work_completed	I need service 	2026-01-02 13:02:25.739155	call	2026-01-02 13:02:25.735	\N	\N	\N	normal	\N	\N	\N	2026-01-12 12:32:49.785	\N	\N	\N	\N	\N	\N	\N	185537	2026-01-12 12:32:49.785	\N	4		\N	2026-01-12 12:33:52.807
\.


--
-- Data for Name: messages; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.messages (id, conversation_id, sender_id, content, is_read, created_at) FROM stdin;
2	1	98c05258-7a35-444b-b7ea-904485997798	Yes please	t	2026-01-03 17:11:38.590942
1	1	39266a6e-f373-4766-adfc-48f4cd3295ec	Hii	t	2026-01-03 17:06:32.970732
35	1	39266a6e-f373-4766-adfc-48f4cd3295ec	I need a setup	t	2026-01-03 17:20:49.517541
\.


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.notifications (id, user_id, type, entity_type, entity_id, title, message, is_read, created_at, read_at) FROM stdin;
5	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	7	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D1	t	2026-01-11 18:23:26.090428	2026-01-12 13:26:10.858
6	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	5	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D11	t	2026-01-11 18:23:26.156272	2026-01-12 13:26:10.858
7	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	4	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D10	t	2026-01-11 18:23:26.157982	2026-01-12 13:26:10.858
8	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	6	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	t	2026-01-11 18:23:26.164177	2026-01-12 13:26:10.858
10	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	10	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D1	t	2026-01-11 18:28:27.643874	2026-01-12 13:26:10.858
1	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	4	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D10	t	2026-01-11 18:23:26.053316	2026-01-12 10:47:12.209
2	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	5	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D11	t	2026-01-11 18:23:26.057895	2026-01-12 10:47:12.209
11	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	11	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	t	2026-01-11 18:41:14.321637	2026-01-12 10:47:12.209
9	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	10	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D1	t	2026-01-11 18:28:27.636699	2026-01-12 10:47:12.209
4	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	7	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D1	t	2026-01-11 18:23:26.07508	2026-01-12 10:47:12.209
12	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	11	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	t	2026-01-11 18:41:14.327331	2026-01-12 13:26:10.858
14	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	12	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	t	2026-01-11 19:25:32.799197	2026-01-12 13:26:10.858
32	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	17	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D23	t	2026-01-12 06:03:49.690072	2026-01-12 13:26:10.858
33	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	18	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D23	t	2026-01-12 06:03:49.691465	2026-01-12 13:26:10.858
34	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	21	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D37	t	2026-01-12 06:03:49.693851	2026-01-12 13:26:10.858
35	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	15	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D23	t	2026-01-12 06:03:49.697045	2026-01-12 13:26:10.858
36	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	22	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D35	t	2026-01-12 06:03:49.699001	2026-01-12 13:26:10.858
37	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	20	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D37	t	2026-01-12 06:03:49.699729	2026-01-12 13:26:10.858
38	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	23	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D34	t	2026-01-12 06:03:49.704149	2026-01-12 13:26:10.858
39	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	26	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D1	t	2026-01-12 06:03:49.708495	2026-01-12 13:26:10.858
40	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	19	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D23	t	2026-01-12 06:03:49.710807	2026-01-12 13:26:10.858
41	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	13	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	t	2026-01-12 06:03:49.711361	2026-01-12 13:26:10.858
42	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	25	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D23	t	2026-01-12 06:03:49.713484	2026-01-12 13:26:10.858
45	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	29	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D10 D11	t	2026-01-12 06:03:49.72269	2026-01-12 13:26:10.858
46	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	24	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D23	t	2026-01-12 06:03:49.725144	2026-01-12 13:26:10.858
48	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	28	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D10 D11	t	2026-01-12 06:03:49.737443	2026-01-12 13:26:10.858
43	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	14	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D34	t	2026-01-12 06:03:49.717627	2026-01-12 13:26:10.858
44	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	16	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D36	t	2026-01-12 06:03:49.720059	2026-01-12 13:26:10.858
3	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	6	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	t	2026-01-11 18:23:26.059968	2026-01-12 10:47:12.209
13	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	12	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	t	2026-01-11 19:25:32.785518	2026-01-12 10:47:12.209
17	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	21	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D37	t	2026-01-12 06:03:49.594193	2026-01-12 10:47:12.209
15	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	18	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D23	t	2026-01-12 06:03:49.594343	2026-01-12 10:47:12.209
18	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	22	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D35	t	2026-01-12 06:03:49.596767	2026-01-12 10:47:12.209
16	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	15	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D23	t	2026-01-12 06:03:49.594164	2026-01-12 10:47:12.209
19	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	17	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D23	t	2026-01-12 06:03:49.592893	2026-01-12 10:47:12.209
20	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	13	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	t	2026-01-12 06:03:49.597186	2026-01-12 10:47:12.209
21	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	19	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D23	t	2026-01-12 06:03:49.621733	2026-01-12 10:47:12.209
22	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	14	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D34	t	2026-01-12 06:03:49.627813	2026-01-12 10:47:12.209
23	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	20	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D37	t	2026-01-12 06:03:49.632649	2026-01-12 10:47:12.209
24	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	16	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D36	t	2026-01-12 06:03:49.63308	2026-01-12 10:47:12.209
25	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	23	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D34	t	2026-01-12 06:03:49.633447	2026-01-12 10:47:12.209
26	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	26	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D1	t	2026-01-12 06:03:49.63605	2026-01-12 10:47:12.209
27	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	25	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D23	t	2026-01-12 06:03:49.638632	2026-01-12 10:47:12.209
28	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	24	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D23	t	2026-01-12 06:03:49.640981	2026-01-12 10:47:12.209
29	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	27	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D1	t	2026-01-12 06:03:49.646541	2026-01-12 10:47:12.209
30	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	28	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D10 D11	t	2026-01-12 06:03:49.649088	2026-01-12 10:47:12.209
31	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	29	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D10 D11	t	2026-01-12 06:03:49.651882	2026-01-12 10:47:12.209
49	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	30	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D23	t	2026-01-12 09:35:54.009219	2026-01-12 10:47:12.209
47	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	27	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D1	t	2026-01-12 06:03:49.732168	2026-01-12 13:26:10.858
50	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	30	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D23	t	2026-01-12 09:35:54.036189	2026-01-12 13:26:10.858
54	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	37	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-13 07:41:01.939265	\N
52	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	33	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-13 07:41:01.938242	\N
53	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	38	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-13 07:41:01.938744	\N
51	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	39	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-13 07:41:01.934845	\N
55	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	35	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-13 07:41:01.937508	\N
56	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	32	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D40	f	2026-01-13 07:41:01.939857	\N
57	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	36	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-13 07:41:02.020982	\N
58	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	34	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D36	f	2026-01-13 07:41:02.031332	\N
59	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	40	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D1	f	2026-01-13 07:41:02.038123	\N
60	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	31	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-13 07:41:02.039151	\N
61	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	41	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D37	f	2026-01-13 07:41:02.04009	\N
62	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	42	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D34	f	2026-01-13 07:41:02.049459	\N
63	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	43	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-13 07:41:02.055375	\N
64	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	39	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-13 07:41:02.34942	\N
65	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	37	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-13 07:41:02.350611	\N
66	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	32	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D40	f	2026-01-13 07:41:02.353457	\N
67	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	38	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-13 07:41:02.368185	\N
68	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	33	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-13 07:41:02.371317	\N
69	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	35	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-13 07:41:02.375856	\N
70	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	40	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D1	f	2026-01-13 07:41:02.379431	\N
71	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	43	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-13 07:41:02.38161	\N
72	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	36	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-13 07:41:02.383449	\N
73	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	42	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D34	f	2026-01-13 07:41:02.38381	\N
74	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	34	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D36	f	2026-01-13 07:41:02.390031	\N
75	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	41	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D37	f	2026-01-13 07:41:02.394229	\N
76	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	31	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-13 07:41:02.397634	\N
79	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	45	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-13 16:03:10.779502	\N
77	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	46	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-13 16:03:10.779658	\N
81	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	49	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-13 16:03:10.779988	\N
80	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	48	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D40	f	2026-01-13 16:03:10.780083	\N
78	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	47	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D36	f	2026-01-13 16:03:10.779772	\N
82	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	50	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D39	f	2026-01-13 16:03:10.783077	\N
83	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	44	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-13 16:03:10.80029	\N
84	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	49	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-13 16:03:10.821296	\N
85	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	46	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-13 16:03:10.823101	\N
86	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	45	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-13 16:03:10.825099	\N
87	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	47	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D36	f	2026-01-13 16:03:10.827308	\N
88	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	48	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D40	f	2026-01-13 16:03:10.828226	\N
89	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	50	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D39	f	2026-01-13 16:03:10.841778	\N
90	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	44	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-13 16:03:10.843495	\N
93	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	53	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D36	f	2026-01-19 17:46:54.802482	\N
92	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	52	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D34	f	2026-01-19 17:46:54.801129	\N
91	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	51	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:54.799922	\N
94	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	54	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-19 17:46:54.811544	\N
95	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	55	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D37	f	2026-01-19 17:46:54.814949	\N
96	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	56	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D36	f	2026-01-19 17:46:54.840258	\N
97	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	58	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D11	f	2026-01-19 17:46:54.853538	\N
98	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	59	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:54.861182	\N
99	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	57	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D10	f	2026-01-19 17:46:54.869854	\N
100	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	60	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D39 D40	f	2026-01-19 17:46:54.879651	\N
101	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	61	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D37	f	2026-01-19 17:46:54.882738	\N
102	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	63	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D37	f	2026-01-19 17:46:54.883815	\N
103	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	62	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:54.887785	\N
104	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	64	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D36	f	2026-01-19 17:46:54.888352	\N
105	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	65	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:54.898234	\N
106	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	66	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33 D35	f	2026-01-19 17:46:54.904705	\N
107	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	67	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D1	f	2026-01-19 17:46:54.908778	\N
108	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	68	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:54.914074	\N
109	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	69	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D1	f	2026-01-19 17:46:54.917429	\N
110	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	70	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:54.923607	\N
111	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	73	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D32	f	2026-01-19 17:46:54.926555	\N
112	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	72	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D1	f	2026-01-19 17:46:54.930068	\N
113	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	74	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D43	f	2026-01-19 17:46:54.943213	\N
114	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	71	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:54.949785	\N
115	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	75	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:54.954067	\N
116	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	76	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D17	f	2026-01-19 17:46:54.95511	\N
117	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	78	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:54.956375	\N
118	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	77	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-19 17:46:54.959357	\N
119	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	79	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33 D35	f	2026-01-19 17:46:54.963721	\N
120	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	81	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:54.972677	\N
133	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	92	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:55.701572	\N
139	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	99	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33 D35	f	2026-01-19 17:46:55.71896	\N
149	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	114	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D17 D32	f	2026-01-19 17:46:55.758505	\N
179	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	51	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:56.678126	\N
186	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	62	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:56.689103	\N
194	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	72	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D1	f	2026-01-19 17:46:56.703242	\N
201	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	71	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:56.71324	\N
213	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	89	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33 D35	f	2026-01-19 17:46:56.865292	\N
218	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	90	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D1	f	2026-01-19 17:46:56.915672	\N
235	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	102	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D44	f	2026-01-19 17:46:56.962893	\N
246	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	122	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-19 17:46:56.990003	\N
255	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	121	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-19 17:46:57.022101	\N
121	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	80	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D1	f	2026-01-19 17:46:54.978028	\N
125	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	87	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:55.522959	\N
129	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	86	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-19 17:46:55.611563	\N
142	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	105	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D7	f	2026-01-19 17:46:55.73876	\N
150	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	113	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-19 17:46:55.76076	\N
159	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	124	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D2	f	2026-01-19 17:46:55.802078	\N
166	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	119	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-19 17:46:56.642003	\N
169	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	128	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-19 17:46:56.662523	\N
176	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	54	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-19 17:46:56.675799	\N
187	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	66	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33 D35	f	2026-01-19 17:46:56.690467	\N
200	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	74	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D43	f	2026-01-19 17:46:56.712834	\N
215	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	86	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-19 17:46:56.877697	\N
221	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	97	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:56.928635	\N
230	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	104	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D3	f	2026-01-19 17:46:56.947853	\N
242	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	123	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D1	f	2026-01-19 17:46:56.976191	\N
247	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	126	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-19 17:46:56.993541	\N
257	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	132	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D1	f	2026-01-19 17:46:57.037551	\N
263	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	137	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D43	f	2026-01-19 17:46:57.115085	\N
267	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	139	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D41	f	2026-01-19 17:46:57.141461	\N
122	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	82	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D1	f	2026-01-19 17:46:55.358335	\N
135	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	95	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:55.712711	\N
148	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	112	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-19 17:46:55.753984	\N
152	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	106	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D1	f	2026-01-19 17:46:55.780145	\N
155	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	116	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-19 17:46:55.790365	\N
162	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	115	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-19 17:46:56.626253	\N
172	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	131	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-19 17:46:56.665304	\N
199	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	78	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:56.707993	\N
204	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	80	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D1	f	2026-01-19 17:46:56.720104	\N
208	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	135	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D38	f	2026-01-19 17:46:56.731101	\N
223	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	93	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D1	f	2026-01-19 17:46:56.934162	\N
233	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	112	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-19 17:46:56.957125	\N
250	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	115	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-19 17:46:57.005508	\N
256	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	119	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-19 17:46:57.023536	\N
266	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	137	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D43	f	2026-01-19 17:46:57.136675	\N
123	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	83	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:55.394967	\N
138	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	98	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D2	f	2026-01-19 17:46:55.717345	\N
144	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	102	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D44	f	2026-01-19 17:46:55.741726	\N
151	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	107	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:55.761168	\N
163	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	122	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-19 17:46:56.630181	\N
193	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	73	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D32	f	2026-01-19 17:46:56.70066	\N
205	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	77	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-19 17:46:56.720688	\N
225	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	105	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D7	f	2026-01-19 17:46:56.936424	\N
231	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	99	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33 D35	f	2026-01-19 17:46:56.948997	\N
238	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	113	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-19 17:46:56.965437	\N
244	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	125	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D4 D7	f	2026-01-19 17:46:56.98403	\N
251	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	128	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-19 17:46:57.024757	\N
260	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	131	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-19 17:46:57.056872	\N
124	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	84	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:55.46476	\N
132	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	91	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:55.701264	\N
140	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	103	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D43	f	2026-01-19 17:46:55.724799	\N
145	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	101	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D43	f	2026-01-19 17:46:55.743166	\N
158	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	117	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:55.801543	\N
174	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	133	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-19 17:46:56.669521	\N
175	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	52	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D34	f	2026-01-19 17:46:56.675819	\N
183	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	56	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D36	f	2026-01-19 17:46:56.686785	\N
202	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	79	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33 D35	f	2026-01-19 17:46:56.714404	\N
219	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	91	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:56.916302	\N
226	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	101	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D43	f	2026-01-19 17:46:56.937668	\N
236	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	106	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D1	f	2026-01-19 17:46:56.962806	\N
249	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	109	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:56.997473	\N
253	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	130	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-19 17:46:57.022586	\N
261	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	135	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D38	f	2026-01-19 17:46:57.063917	\N
126	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	85	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:55.554937	\N
143	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	100	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D41	f	2026-01-19 17:46:55.739417	\N
157	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	123	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D1	f	2026-01-19 17:46:55.799452	\N
165	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	121	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-19 17:46:56.640491	\N
168	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	127	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:56.659704	\N
185	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	64	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D36	f	2026-01-19 17:46:56.688628	\N
196	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	69	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D1	f	2026-01-19 17:46:56.70503	\N
203	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	81	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:56.718947	\N
210	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	84	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:56.773733	\N
212	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	85	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:56.83467	\N
220	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	95	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:56.927987	\N
224	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	96	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D1	f	2026-01-19 17:46:56.936069	\N
229	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	100	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D41	f	2026-01-19 17:46:56.946743	\N
240	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	117	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:56.970547	\N
248	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	118	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D17	f	2026-01-19 17:46:56.995205	\N
262	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	136	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:57.075879	\N
264	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	138	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D32	f	2026-01-19 17:46:57.116153	\N
127	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	89	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33 D35	f	2026-01-19 17:46:55.575741	\N
131	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	90	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D1	f	2026-01-19 17:46:55.697667	\N
141	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	104	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D3	f	2026-01-19 17:46:55.727621	\N
147	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	111	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-19 17:46:55.749597	\N
154	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	109	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:55.787593	\N
161	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	120	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-19 17:46:55.810165	\N
167	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	134	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D3	f	2026-01-19 17:46:56.642394	\N
170	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	129	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-19 17:46:56.663197	\N
181	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	58	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D11	f	2026-01-19 17:46:56.682154	\N
188	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	65	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:56.693777	\N
192	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	61	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D37	f	2026-01-19 17:46:56.698392	\N
195	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	70	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:56.703592	\N
207	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	82	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D1	f	2026-01-19 17:46:56.727181	\N
214	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	88	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:56.872207	\N
217	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	92	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:56.912788	\N
227	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	110	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D32	f	2026-01-19 17:46:56.940192	\N
239	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	116	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-19 17:46:56.966418	\N
268	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	138	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D32	f	2026-01-19 17:46:57.147843	\N
128	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	88	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:55.580006	\N
130	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	94	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D1	f	2026-01-19 17:46:55.695181	\N
137	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	97	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:55.714541	\N
153	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	108	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D40	f	2026-01-19 17:46:55.782245	\N
156	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	125	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D4 D7	f	2026-01-19 17:46:55.793286	\N
173	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	132	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D1	f	2026-01-19 17:46:56.666508	\N
178	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	57	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D10	f	2026-01-19 17:46:56.677743	\N
182	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	63	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D37	f	2026-01-19 17:46:56.686708	\N
190	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	68	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:56.697768	\N
198	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	76	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D17	f	2026-01-19 17:46:56.707729	\N
209	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	136	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:56.740747	\N
211	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	87	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:56.81544	\N
216	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	94	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D1	f	2026-01-19 17:46:56.913322	\N
222	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	98	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D2	f	2026-01-19 17:46:56.933789	\N
228	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	103	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D43	f	2026-01-19 17:46:56.942787	\N
237	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	114	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D17 D32	f	2026-01-19 17:46:56.964362	\N
245	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	120	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-19 17:46:56.988673	\N
254	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	127	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:57.023386	\N
134	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	93	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D1	f	2026-01-19 17:46:55.707715	\N
160	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	118	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D17	f	2026-01-19 17:46:55.804575	\N
177	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	53	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D36	f	2026-01-19 17:46:56.676706	\N
184	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	59	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:56.68696	\N
191	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	67	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D1	f	2026-01-19 17:46:56.698191	\N
243	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	124	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D2	f	2026-01-19 17:46:56.978061	\N
252	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	134	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D3	f	2026-01-19 17:46:57.025113	\N
265	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	139	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D41	f	2026-01-19 17:46:57.117366	\N
136	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	96	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D1	f	2026-01-19 17:46:55.713495	\N
146	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	110	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D32	f	2026-01-19 17:46:55.748215	\N
164	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	126	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-19 17:46:56.632097	\N
171	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	130	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-19 17:46:56.663778	\N
180	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	55	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D37	f	2026-01-19 17:46:56.680545	\N
189	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	60	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D39 D40	f	2026-01-19 17:46:56.696134	\N
197	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	75	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:56.707386	\N
206	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	83	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:56.723362	\N
232	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	111	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-19 17:46:56.950284	\N
234	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	107	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-19 17:46:56.959903	\N
241	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	108	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D40	f	2026-01-19 17:46:56.97505	\N
258	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	129	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-19 17:46:57.043098	\N
259	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	133	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-19 17:46:57.051521	\N
269	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	143	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33 D35	f	2026-01-21 04:27:43.571419	\N
271	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	144	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:43.571923	\N
273	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	145	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:43.57309	\N
270	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	140	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-21 04:27:43.57224	\N
272	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	141	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-21 04:27:43.571514	\N
274	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	147	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:43.582514	\N
275	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	142	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-21 04:27:43.610116	\N
276	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	146	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:43.615239	\N
277	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	149	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:43.619068	\N
278	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	151	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:43.621158	\N
279	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	150	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:43.621428	\N
280	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	148	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:43.631817	\N
281	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	152	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:43.638042	\N
282	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	153	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:43.649642	\N
283	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	143	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33 D35	f	2026-01-21 04:27:43.693992	\N
284	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	145	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:43.697144	\N
285	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	147	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:43.699135	\N
286	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	140	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-21 04:27:43.701609	\N
287	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	144	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:43.70281	\N
288	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	141	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-21 04:27:43.707496	\N
289	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	146	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:43.710614	\N
290	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	149	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:43.715767	\N
291	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	151	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:43.716241	\N
292	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	152	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:43.717055	\N
293	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	142	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-21 04:27:43.717605	\N
294	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	150	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:43.719757	\N
295	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	148	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:43.723185	\N
296	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	153	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.157384	\N
297	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	154	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.406595	\N
298	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	155	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.455671	\N
299	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	156	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.456244	\N
300	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	157	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.566723	\N
301	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	154	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.58899	\N
302	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	158	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.590308	\N
303	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	160	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-21 04:27:44.619466	\N
308	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	162	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-21 04:27:44.727679	\N
325	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	162	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-21 04:27:44.780251	\N
339	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	172	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.822656	\N
342	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	170	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.834808	\N
354	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	182	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-21 04:27:44.969053	\N
363	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	196	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-21 04:27:46.553154	\N
403	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	200	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-21 04:27:48.166725	\N
408	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	203	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-21 04:27:48.19824	\N
414	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	210	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-21 04:27:48.232691	\N
304	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	159	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.684571	\N
314	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	160	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-21 04:27:44.741983	\N
317	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	167	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.753297	\N
321	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	161	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D1	f	2026-01-21 04:27:44.768521	\N
326	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	175	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.781796	\N
338	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	178	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.817711	\N
348	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	178	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.851703	\N
356	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	185	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.973153	\N
365	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	195	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-21 04:27:46.556356	\N
376	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	209	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-21 04:27:47.105538	\N
381	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	214	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-21 04:27:47.492301	\N
396	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	192	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:48.114039	\N
400	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	195	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-21 04:27:48.134877	\N
405	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	201	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-21 04:27:48.172692	\N
416	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	206	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-21 04:27:48.235626	\N
305	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	155	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.712108	\N
322	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	171	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.770157	\N
331	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	166	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.795924	\N
336	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	168	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.814046	\N
367	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	198	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D40	f	2026-01-21 04:27:46.9882	\N
372	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	205	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-21 04:27:47.029014	\N
394	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	191	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:48.111648	\N
398	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	196	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-21 04:27:48.131335	\N
411	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	207	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-21 04:27:48.222838	\N
306	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	156	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.713101	\N
327	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	174	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.783595	\N
330	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	164	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.789739	\N
350	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	187	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-21 04:27:44.953557	\N
359	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	190	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:46.447337	\N
362	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	194	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-21 04:27:46.551356	\N
375	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	206	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-21 04:27:47.096413	\N
378	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	208	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-21 04:27:47.170666	\N
383	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	212	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-21 04:27:47.937764	\N
389	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	183	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D1	f	2026-01-21 04:27:48.07168	\N
402	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	198	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D40	f	2026-01-21 04:27:48.164505	\N
407	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	204	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-21 04:27:48.196587	\N
413	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	211	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-21 04:27:48.231151	\N
307	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	161	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D1	f	2026-01-21 04:27:44.720101	\N
313	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	157	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.740119	\N
323	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	172	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.773158	\N
333	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	177	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.801832	\N
340	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	171	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.825747	\N
352	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	189	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.959641	\N
357	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	188	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.973792	\N
369	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	203	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-21 04:27:46.992235	\N
374	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	199	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-21 04:27:47.03318	\N
386	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	187	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-21 04:27:48.035741	\N
391	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	184	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-21 04:27:48.074108	\N
309	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	163	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.728668	\N
315	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	166	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.744739	\N
332	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	176	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.797913	\N
337	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	179	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D40	f	2026-01-21 04:27:44.816661	\N
344	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	173	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.841005	\N
349	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	181	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.951298	\N
353	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	184	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-21 04:27:44.967041	\N
360	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	191	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:46.450706	\N
370	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	202	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-21 04:27:47.018187	\N
392	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	186	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:48.10167	\N
420	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	215	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D32	f	2026-01-21 04:27:48.551731	\N
310	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	164	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.730186	\N
316	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	169	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.751832	\N
319	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	159	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.762754	\N
324	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	163	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.776394	\N
343	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	174	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.836386	\N
366	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	197	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D35 D39	f	2026-01-21 04:27:46.985421	\N
371	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	201	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-21 04:27:47.026637	\N
384	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	181	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:48.032228	\N
393	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	190	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:48.109739	\N
397	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	194	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-21 04:27:48.129305	\N
410	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	209	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-21 04:27:48.221151	\N
419	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	215	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D32	f	2026-01-21 04:27:48.54563	\N
311	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	165	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-21 04:27:44.731023	\N
318	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	168	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.758996	\N
320	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	170	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.765318	\N
329	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	165	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-21 04:27:44.787246	\N
345	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	176	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.842582	\N
347	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	179	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D40	f	2026-01-21 04:27:44.850152	\N
351	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	180	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.957416	\N
368	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	200	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-21 04:27:46.990372	\N
373	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	204	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-21 04:27:47.03099	\N
385	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	180	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:48.034427	\N
390	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	185	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:48.073259	\N
395	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	188	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:48.113026	\N
399	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	193	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-21 04:27:48.133067	\N
412	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	208	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-21 04:27:48.224378	\N
312	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	158	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.738847	\N
334	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	167	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.805464	\N
341	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	175	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.83372	\N
355	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	183	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D1	f	2026-01-21 04:27:44.972442	\N
364	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	193	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-21 04:27:46.556153	\N
379	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	211	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-21 04:27:47.174154	\N
380	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	210	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-21 04:27:47.49036	\N
387	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	189	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:48.058588	\N
404	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	202	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-21 04:27:48.169567	\N
409	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	199	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-21 04:27:48.200095	\N
415	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	214	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-21 04:27:48.234127	\N
328	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	173	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.785392	\N
335	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	169	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.807246	\N
346	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	177	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:44.84526	\N
358	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	186	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:46.44277	\N
361	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	192	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 04:27:46.5489	\N
377	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	207	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-21 04:27:47.169318	\N
382	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	213	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-21 04:27:47.936351	\N
388	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	182	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-21 04:27:48.070267	\N
401	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	197	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D35 D39	f	2026-01-21 04:27:48.162251	\N
406	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	205	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-21 04:27:48.194558	\N
417	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	212	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-21 04:27:48.266116	\N
418	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	213	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-21 04:27:48.282573	\N
421	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	216	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-21 05:30:02.26836	\N
422	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	216	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-21 05:30:02.275054	\N
423	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	218	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-21 11:55:25.264112	\N
424	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	219	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-21 11:55:25.276029	\N
425	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	220	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-21 11:55:25.30142	\N
426	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	222	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D11	f	2026-01-21 11:55:25.306203	\N
427	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	219	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-21 11:55:25.312967	\N
428	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	218	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-21 11:55:25.317353	\N
429	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	221	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D10	f	2026-01-21 11:55:25.390017	\N
430	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	221	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D10	f	2026-01-21 11:55:25.406529	\N
431	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	220	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-21 11:55:25.417101	\N
432	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	222	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D11	f	2026-01-21 11:55:25.429531	\N
433	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	223	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D37	f	2026-01-21 15:45:02.693826	\N
434	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	226	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D34	f	2026-01-21 15:45:02.694964	\N
435	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	225	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D36	f	2026-01-21 15:45:02.694903	\N
436	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	224	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D24	f	2026-01-21 15:45:02.695789	\N
437	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	223	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D37	f	2026-01-21 15:45:02.824345	\N
438	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	224	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D24	f	2026-01-21 15:45:02.825951	\N
439	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	225	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D36	f	2026-01-21 15:45:02.831537	\N
440	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	226	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D34	f	2026-01-21 15:45:02.834054	\N
441	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	227	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D37	f	2026-01-21 16:00:01.701006	\N
442	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	228	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D24	f	2026-01-21 16:00:01.704314	\N
443	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	227	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D37	f	2026-01-21 16:00:01.721038	\N
444	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	228	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D24	f	2026-01-21 16:00:01.723056	\N
445	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	230	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D34	f	2026-01-21 16:00:01.729396	\N
446	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	229	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D36	f	2026-01-21 16:00:01.729519	\N
447	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	230	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D34	f	2026-01-21 16:00:01.740267	\N
448	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	229	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D36	f	2026-01-21 16:00:01.741655	\N
449	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	231	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D24	f	2026-01-21 16:30:01.941897	\N
450	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	231	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D24	f	2026-01-21 16:30:01.949098	\N
451	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	234	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D36	f	2026-01-21 16:30:02.073178	\N
452	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	233	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D34	f	2026-01-21 16:30:02.07327	\N
453	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	232	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D37	f	2026-01-21 16:30:02.074793	\N
454	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	234	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D36	f	2026-01-21 16:30:02.090388	\N
455	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	233	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D34	f	2026-01-21 16:30:02.092712	\N
456	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	232	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D37	f	2026-01-21 16:30:02.095404	\N
457	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	236	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-21 18:15:02.295325	\N
458	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	235	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-21 18:15:02.295348	\N
459	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	237	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-21 18:15:02.2963	\N
460	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	236	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-21 18:15:02.312595	\N
461	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	235	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-21 18:15:02.317606	\N
462	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	237	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-21 18:15:02.317994	\N
463	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	238	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33 D35	f	2026-01-21 18:30:01.713398	\N
464	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	238	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33 D35	f	2026-01-21 18:30:01.722512	\N
466	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	244	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-22 11:15:57.531596	\N
465	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	241	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-22 11:15:57.530197	\N
467	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	243	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-22 11:15:57.531376	\N
470	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	240	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-22 11:15:57.532831	\N
469	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	242	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D1	f	2026-01-22 11:15:57.531196	\N
468	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	239	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-22 11:15:57.531142	\N
471	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	245	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-22 11:15:57.536145	\N
472	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	248	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-22 11:15:57.53844	\N
473	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	247	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-22 11:15:57.540179	\N
474	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	246	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D1	f	2026-01-22 11:15:57.541096	\N
475	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	249	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-22 11:15:57.541495	\N
476	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	251	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-22 11:15:57.541843	\N
477	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	252	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-22 11:15:57.542401	\N
478	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	250	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-22 11:15:57.544276	\N
479	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	253	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-22 11:15:57.545786	\N
480	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	254	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-22 11:15:57.546427	\N
481	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	239	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-22 11:15:57.650705	\N
482	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	242	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D1	f	2026-01-22 11:15:57.65473	\N
483	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	240	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-22 11:15:57.653058	\N
484	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	241	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-22 11:15:57.659516	\N
485	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	243	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-22 11:15:57.662893	\N
486	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	246	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D1	f	2026-01-22 11:15:57.668287	\N
487	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	252	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-22 11:15:57.669395	\N
488	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	244	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-22 11:15:57.67026	\N
489	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	245	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-22 11:15:57.667096	\N
490	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	247	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-22 11:15:57.671282	\N
491	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	248	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-22 11:15:57.672607	\N
492	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	249	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-22 11:15:57.674383	\N
493	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	253	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-22 11:15:57.675902	\N
494	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	254	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-22 11:15:57.676076	\N
495	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	251	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-22 11:15:57.676235	\N
496	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	250	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-22 11:15:57.675359	\N
497	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	255	Info: NVR Issue Detected	PSM TEMPLE: Illegal Login	f	2026-01-22 11:45:01.857934	\N
498	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	255	Info: Customer NVR Issue	PSM TEMPLE: Illegal Login	f	2026-01-22 11:45:01.872598	\N
499	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	257	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-22 12:15:01.872756	\N
500	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	258	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-22 12:15:01.873346	\N
501	39266a6e-f373-4766-adfc-48f4cd3295ec	nvr_issue	nvr_issue	256	Info: NVR Issue Detected	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-22 12:15:01.875796	\N
502	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	258	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D10 D11	f	2026-01-22 12:15:01.908503	\N
503	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	257	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D33	f	2026-01-22 12:15:01.923618	\N
504	98c05258-7a35-444b-b7ea-904485997798	nvr_issue	nvr_issue	256	Info: Customer NVR Issue	PSM TEMPLE: Video Signal Lost On Channel D35	f	2026-01-22 12:15:01.930285	\N
\.


--
-- Data for Name: nvr_issues; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.nvr_issues (id, nvr_id, provider_id, customer_id, external_message_id, serial_number, incident_type, severity, occurred_at, reported_at, summary, description, raw_email_subject, raw_email_body, sender_email, status, resolved_at, resolution_notes, created_at, updated_at) FROM stdin;
4	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dq2x65l1pz1xqk@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-11 17:46:02	PSM TEMPLE: Video Signal Lost On Channel D10	This is an automatically generated e-mail from your NVR.\n\nEVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-11,23:19:03\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  \n\n	PSM TEMPLE: Video Signal Lost On Channel D10	This is an automatically generated e-mail from your NVR.\n\nEVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-11,23:19:03\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  \n\n	noreply-support@kyro360.com	open	\N	\N	2026-01-11 18:23:26.037635	2026-01-11 18:23:26.037635
5	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dq2x91mxrz1xtK@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-11 17:46:05	PSM TEMPLE: Video Signal Lost On Channel D11	This is an automatically generated e-mail from your NVR.\n\nEVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-11,23:19:04\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 02(D11)  \n\n	PSM TEMPLE: Video Signal Lost On Channel D11	This is an automatically generated e-mail from your NVR.\n\nEVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-11,23:19:04\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 02(D11)  \n\n	noreply-support@kyro360.com	open	\N	\N	2026-01-11 18:23:26.045236	2026-01-11 18:23:26.045236
6	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dq21n3Pnsz1xtb@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-11 17:05:01	PSM TEMPLE: Illegal Login	This is an automatically generated e-mail from your NVR.\n\nEVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-11,22:38:02\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\n\n\n	PSM TEMPLE: Illegal Login	This is an automatically generated e-mail from your NVR.\n\nEVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-11,22:38:02\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\n\n\n	noreply-support@kyro360.com	open	\N	\N	2026-01-11 18:23:26.04727	2026-01-11 18:23:26.04727
7	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dq2xK5776z1xqk@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-11 17:46:13	PSM TEMPLE: Video Signal Lost On Channel D1	This is an automatically generated e-mail from your NVR.\n\nEVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-11,23:19:14\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)  \n\n	PSM TEMPLE: Video Signal Lost On Channel D1	This is an automatically generated e-mail from your NVR.\n\nEVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-11,23:19:14\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)  \n\n	noreply-support@kyro360.com	open	\N	\N	2026-01-11 18:23:26.062009	2026-01-11 18:23:26.062009
10	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dq3rQ4vDJz1xqk@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-11 18:27:02	PSM TEMPLE: Video Signal Lost On Channel D1	This is an automatically generated e-mail from your NVR.\n\nEVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-12,00:00:03\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)  \n\n	PSM TEMPLE: Video Signal Lost On Channel D1	This is an automatically generated e-mail from your NVR.\n\nEVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-12,00:00:03\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)  \n\n	noreply-support@kyro360.com	open	\N	\N	2026-01-11 18:28:27.571907	2026-01-11 18:28:27.571907
12	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dq47r4C3tz1xqr@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-11 18:40:24	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-12,00:13:25\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-12,00:13:25\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-11 19:25:32.683415	2026-01-11 19:25:32.683415
13	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dqHFG3nTrz44bK@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-12 03:00:50	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-12,08:33:51\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-12,08:33:51\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-12 06:03:49.434966	2026-01-12 06:03:49.434966
14	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dqDRh2zg0z1xqs@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-12 00:54:40	PSM TEMPLE: Video Signal Lost On Channel D34	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-12,06:27:41\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome(D34)	PSM TEMPLE: Video Signal Lost On Channel D34	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-12,06:27:41\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome(D34)	noreply-support@kyro360.com	open	\N	\N	2026-01-12 06:03:49.435769	2026-01-12 06:03:49.435769
15	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dqHKM27Khz441N@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-12 03:04:23	PSM TEMPLE: Video Signal Lost On Channel D23	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-12,08:37:24\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   LIBRARY ENTRENCE(D23)	PSM TEMPLE: Video Signal Lost On Channel D23	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-12,08:37:24\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   LIBRARY ENTRENCE(D23)	noreply-support@kyro360.com	open	\N	\N	2026-01-12 06:03:49.440224	2026-01-12 06:03:49.440224
16	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dqDRs2SL0z44bK@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-12 00:54:49	PSM TEMPLE: Video Signal Lost On Channel D36	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-12,06:27:51\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   M ENTRENCE VIEW (D36)	PSM TEMPLE: Video Signal Lost On Channel D36	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-12,06:27:51\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   M ENTRENCE VIEW (D36)	noreply-support@kyro360.com	open	\N	\N	2026-01-12 06:03:49.43726	2026-01-12 06:03:49.43726
18	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dqHVs4Ysjz442n@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-12 03:12:37	PSM TEMPLE: Video Signal Lost On Channel D23	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-12,08:45:39\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   LIBRARY ENTRENCE(D23)	PSM TEMPLE: Video Signal Lost On Channel D23	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-12,08:45:39\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   LIBRARY ENTRENCE(D23)	noreply-support@kyro360.com	open	\N	\N	2026-01-12 06:03:49.441718	2026-01-12 06:03:49.441718
19	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dqHHK2Qrrz31Qf@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-12 03:02:37	PSM TEMPLE: Video Signal Lost On Channel D23	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-12,08:35:38\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   LIBRARY ENTRENCE(D23)	PSM TEMPLE: Video Signal Lost On Channel D23	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-12,08:35:38\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   LIBRARY ENTRENCE(D23)	noreply-support@kyro360.com	open	\N	\N	2026-01-12 06:03:49.44069	2026-01-12 06:03:49.44069
25	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dqK2f6jl3z1xy2@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-12 04:21:46	PSM TEMPLE: Video Signal Lost On Channel D23	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-12,09:54:48\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   LIBRARY ENTRENCE(D23)	PSM TEMPLE: Video Signal Lost On Channel D23	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-12,09:54:48\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   LIBRARY ENTRENCE(D23)	noreply-support@kyro360.com	open	\N	\N	2026-01-12 06:03:49.462219	2026-01-12 06:03:49.462219
27	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dqBkG69rFz1xsT@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-11 23:37:10	PSM TEMPLE: Video Signal Lost On Channel D1	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-12,05:10:11\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)	PSM TEMPLE: Video Signal Lost On Channel D1	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-12,05:10:11\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)	noreply-support@kyro360.com	open	\N	\N	2026-01-12 06:03:49.46738	2026-01-12 06:03:49.46738
17	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dqHLp0cWCz1xqk@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-12 03:05:37	PSM TEMPLE: Video Signal Lost On Channel D23	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-12,08:38:39\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   LIBRARY ENTRENCE(D23)	PSM TEMPLE: Video Signal Lost On Channel D23	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-12,08:38:39\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   LIBRARY ENTRENCE(D23)	noreply-support@kyro360.com	open	\N	\N	2026-01-12 06:03:49.440823	2026-01-12 06:03:49.440823
23	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dqHFL0vyzz31tj@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-12 03:00:53	PSM TEMPLE: Video Signal Lost On Channel D34	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-12,08:33:54\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome(D34)	PSM TEMPLE: Video Signal Lost On Channel D34	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-12,08:33:54\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome(D34)	noreply-support@kyro360.com	open	\N	\N	2026-01-12 06:03:49.460992	2026-01-12 06:03:49.460992
20	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dqHFS67hKz442k@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-12 03:01:00	PSM TEMPLE: Video Signal Lost On Channel D37	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-12,08:34:01\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BUS STOP VIEW(D37)	PSM TEMPLE: Video Signal Lost On Channel D37	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-12,08:34:01\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BUS STOP VIEW(D37)	noreply-support@kyro360.com	open	\N	\N	2026-01-12 06:03:49.442634	2026-01-12 06:03:49.442634
21	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dqDS34Nxbz1xy0@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-12 00:54:59	PSM TEMPLE: Video Signal Lost On Channel D37	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-12,06:28:01\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BUS STOP VIEW(D37)	PSM TEMPLE: Video Signal Lost On Channel D37	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-12,06:28:01\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BUS STOP VIEW(D37)	noreply-support@kyro360.com	open	\N	\N	2026-01-12 06:03:49.441448	2026-01-12 06:03:49.441448
22	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dqDRk50zRz1xtK@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-12 00:54:42	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-12,06:27:42\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-12,06:27:42\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	noreply-support@kyro360.com	open	\N	\N	2026-01-12 06:03:49.437804	2026-01-12 06:03:49.437804
24	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dqHP14k0Xz1xsT@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-12 03:07:33	PSM TEMPLE: Video Signal Lost On Channel D23	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-12,08:40:35\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   LIBRARY ENTRENCE(D23)	PSM TEMPLE: Video Signal Lost On Channel D23	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-12,08:40:35\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   LIBRARY ENTRENCE(D23)	noreply-support@kyro360.com	open	\N	\N	2026-01-12 06:03:49.461603	2026-01-12 06:03:49.461603
26	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dq7Dz6YWkz1xy2@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-11 21:00:03	PSM TEMPLE: Video Signal Lost On Channel D1	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-12,02:33:04\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)	PSM TEMPLE: Video Signal Lost On Channel D1	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-12,02:33:04\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)	noreply-support@kyro360.com	open	\N	\N	2026-01-12 06:03:49.463033	2026-01-12 06:03:49.463033
28	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dqBk34TwNz31qF@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-11 23:36:59	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-12,05:10:00\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-12,05:10:00\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	noreply-support@kyro360.com	open	\N	\N	2026-01-12 06:03:49.468983	2026-01-12 06:03:49.468983
29	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dq7Dn1yxVz1xqk@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-11 20:59:53	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-12,02:32:53\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-12,02:32:53\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	noreply-support@kyro360.com	open	\N	\N	2026-01-12 06:03:49.469833	2026-01-12 06:03:49.469833
30	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dqRz03fhHz1xrr@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-12 09:34:04	PSM TEMPLE: Video Signal Lost On Channel D23	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-12,15:07:05\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   LIBRARY ENTRENCE(D23)	PSM TEMPLE: Video Signal Lost On Channel D23	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-12,15:07:05\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   LIBRARY ENTRENCE(D23)	noreply-support@kyro360.com	open	\N	\N	2026-01-12 09:35:53.937185	2026-01-12 09:35:53.937185
35	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dqzbc0pDcz3xgx@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-13 06:19:07	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-13,11:52:09\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-13,11:52:09\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-13 07:41:00.868846	2026-01-13 07:41:00.868846
32	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dqwfR10h1z1xqr@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-13 04:06:22	PSM TEMPLE: Video Signal Lost On Channel D40	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-13,09:39:21\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   REST ROOM AREA 02(D40)	PSM TEMPLE: Video Signal Lost On Channel D40	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-13,09:39:21\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   REST ROOM AREA 02(D40)	noreply-support@kyro360.com	open	\N	\N	2026-01-13 07:41:00.870484	2026-01-13 07:41:00.870484
38	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dqytY0Qksz1xqs@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-13 05:47:00	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-13,11:20:02\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-13,11:20:02\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-13 07:41:00.86319	2026-01-13 07:41:00.86319
31	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dqyrx20vyz3yBb@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-13 05:45:37	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-13,11:18:38\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-13,11:18:38\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-13 07:41:00.869862	2026-01-13 07:41:00.869862
37	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dqxHf0LGgz35p7@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-13 04:35:09	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-13,10:08:11\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-13,10:08:11\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-13 07:41:00.866496	2026-01-13 07:41:00.866496
39	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dqqtM1H6Fz443J@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-13 00:31:23	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-13,06:04:22\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-13,06:04:22\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	noreply-support@kyro360.com	open	\N	\N	2026-01-13 07:41:00.865694	2026-01-13 07:41:00.865694
41	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dqzcQ5W3Bz1xqk@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-13 06:19:50	PSM TEMPLE: Video Signal Lost On Channel D37	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-13,11:52:52\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BUS STOP VIEW(D37)	PSM TEMPLE: Video Signal Lost On Channel D37	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-13,11:52:52\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BUS STOP VIEW(D37)	noreply-support@kyro360.com	open	\N	\N	2026-01-13 07:41:00.892912	2026-01-13 07:41:00.892912
43	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dqyHm2qBpz1xrn@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-13 05:20:20	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-13,10:53:21\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-13,10:53:21\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-13 07:41:00.897841	2026-01-13 07:41:00.897841
135	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvnQm3rKzz3ydy@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-19 10:54:40	PSM TEMPLE: Video Signal Lost On Channel D38	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,16:27:42\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   AMBULANCE PARKING (D38)	PSM TEMPLE: Video Signal Lost On Channel D38	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,16:27:42\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   AMBULANCE PARKING (D38)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.694454	2026-01-19 17:46:55.694454
152	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw5K33spCz1xqr@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-19 22:50:47	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,04:23:51\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,04:23:51\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:43.515107	2026-01-21 04:27:43.515107
167	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw6wF2c6Lz3yhK@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-20 00:02:53	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,05:35:56\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,05:35:56\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.716645	2026-01-21 04:27:44.716645
172	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw6xK6PQ2z442P@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-20 00:03:49	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,05:36:53\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,05:36:53\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.741076	2026-01-21 04:27:44.741076
177	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw6yD11gBz1xrn@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-20 00:04:35	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,05:37:39\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,05:37:39\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.759683	2026-01-21 04:27:44.759683
178	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw6yN2mdMz2xgf@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-20 00:04:44	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,05:37:47\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,05:37:47\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.771628	2026-01-21 04:27:44.771628
181	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw9QK2cJ9z3xjQ@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-20 01:55:37	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,07:28:40\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,07:28:40\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.913249	2026-01-21 04:27:44.913249
182	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dwBV81WZpz31Kn@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-20 02:44:00	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,08:17:03\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,08:17:03\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.914167	2026-01-21 04:27:44.914167
184	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dwBVW2fjCz1xqr@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-20 02:44:19	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,08:17:23\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,08:17:23\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.915749	2026-01-21 04:27:44.915749
183	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dwBVL1H5Rz35pS@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-20 02:44:10	PSM TEMPLE: Video Signal Lost On Channel D1	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,08:17:14\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)	PSM TEMPLE: Video Signal Lost On Channel D1	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,08:17:14\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.914824	2026-01-21 04:27:44.914824
185	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dwKm04z8Rz4475@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-20 08:11:28	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,13:44:32\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,13:44:32\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.916411	2026-01-21 04:27:44.916411
186	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dwLRH0XFcz31tg@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-20 08:42:00	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,14:15:02\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,14:15:02\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.918802	2026-01-21 04:27:44.918802
36	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dqy534Y6Tz3yf2@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-13 05:11:03	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-13,10:44:04\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-13,10:44:04\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-13 07:41:00.862798	2026-01-13 07:41:00.862798
47	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dr7M30qPxz1xrv@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-13 12:08:46	PSM TEMPLE: Video Signal Lost On Channel D36	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-13,17:41:48\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   M ENTRENCE VIEW (D36)	PSM TEMPLE: Video Signal Lost On Channel D36	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-13,17:41:48\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   M ENTRENCE VIEW (D36)	noreply-support@kyro360.com	open	\N	\N	2026-01-13 16:03:10.693806	2026-01-13 16:03:10.693806
51	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4drWtY444dz1yRG@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-14 03:33:57	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-14,09:06:58\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-14,09:06:58\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:53.838089	2026-01-19 17:46:53.838089
59	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4drbkx1yfdz3yhG@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-14 06:27:37	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-14,12:00:38\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-14,12:00:38\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:53.975522	2026-01-19 17:46:53.975522
75	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dsLSc13Klz1ySm@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-15 11:32:47	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-15,17:05:49\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-15,17:05:49\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:54.082085	2026-01-19 17:46:54.082085
84	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dsyDp6Q32z1xrn@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-16 11:24:42	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-16,16:57:46\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-16,16:57:46\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:54.33277	2026-01-19 17:46:54.33277
95	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dttyF4lt0z1xqr@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-18 00:00:21	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-18,05:33:25\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-18,05:33:25\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.398888	2026-01-19 17:46:55.398888
103	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvFsB5DR1z31Qf@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-18 14:12:14	PSM TEMPLE: Video Signal Lost On Channel D43	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-18,19:45:17\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   PSM CASH(D43)	PSM TEMPLE: Video Signal Lost On Channel D43	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-18,19:45:17\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   PSM CASH(D43)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.441308	2026-01-19 17:46:55.441308
110	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvFtk47XBz2xrK@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-18 14:13:34	PSM TEMPLE: Video Signal Lost On Channel D32	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-18,19:46:37\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   Camera 01(D32)	PSM TEMPLE: Video Signal Lost On Channel D32	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-18,19:46:37\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   Camera 01(D32)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.458228	2026-01-19 17:46:55.458228
114	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvFQ55znQz440d@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-18 13:52:13	PSM TEMPLE: Video Signal Lost On Channel D17 D32	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-18,19:25:16\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   Camera 01(D17)  Camera 01(D32)	PSM TEMPLE: Video Signal Lost On Channel D17 D32	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-18,19:25:16\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   Camera 01(D17)  Camera 01(D32)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.470197	2026-01-19 17:46:55.470197
123	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvVcX3tjTz2xgf@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-18 23:47:08	PSM TEMPLE: Video Signal Lost On Channel D1	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,05:20:11\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)	PSM TEMPLE: Video Signal Lost On Channel D1	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,05:20:11\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.477363	2026-01-19 17:46:55.477363
127	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvp5L2bMZz440d@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-19 11:24:38	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,16:57:40\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,16:57:40\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.519313	2026-01-19 17:46:55.519313
49	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dr6961Bdpz35p6@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-13 11:15:05	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-13,16:48:07\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-13,16:48:07\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-13 16:03:10.693161	2026-01-13 16:03:10.693161
52	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4drWtk73mQz1xvD@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-14 03:34:06	PSM TEMPLE: Video Signal Lost On Channel D34	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-14,09:07:08\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome(D34)	PSM TEMPLE: Video Signal Lost On Channel D34	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-14,09:07:08\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome(D34)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:53.861769	2026-01-19 17:46:53.861769
64	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4drdH01DbJz3yhK@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-14 07:37:00	PSM TEMPLE: Video Signal Lost On Channel D36	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-14,13:10:02\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   M ENTRENCE VIEW (D36)	PSM TEMPLE: Video Signal Lost On Channel D36	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-14,13:10:02\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   M ENTRENCE VIEW (D36)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:53.999769	2026-01-19 17:46:53.999769
73	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dsBK26hQkz31tk@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-15 05:25:42	PSM TEMPLE: Video Signal Lost On Channel D32	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-15,10:58:44\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   Camera 01(D32)	PSM TEMPLE: Video Signal Lost On Channel D32	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-15,10:58:44\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   Camera 01(D32)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:54.079385	2026-01-19 17:46:54.079385
81	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dsg4p6z7Lz35pZ@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-16 00:01:46	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-16,05:34:48\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-16,05:34:48\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:54.160436	2026-01-19 17:46:54.160436
88	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dtLyy6tJtz440g@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-17 02:59:06	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-17,08:32:09\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-17,08:32:09\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:54.799339	2026-01-19 17:46:54.799339
93	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dtLyw3xRLz3xLX@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-17 02:59:04	PSM TEMPLE: Video Signal Lost On Channel D1	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-17,08:32:06\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)	PSM TEMPLE: Video Signal Lost On Channel D1	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-17,08:32:06\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.380607	2026-01-19 17:46:55.380607
102	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvFQG00Npz1xqs@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-18 13:52:21	PSM TEMPLE: Video Signal Lost On Channel D44	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-18,19:25:25\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   DONATION COUNTER(D44)	PSM TEMPLE: Video Signal Lost On Channel D44	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-18,19:25:25\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   DONATION COUNTER(D44)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.414321	2026-01-19 17:46:55.414321
121	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvgyw2wxyz2xgf@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-19 06:48:40	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-19,12:21:42\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-19,12:21:42\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.476129	2026-01-19 17:46:55.476129
134	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvnQX1gBzz35pj@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-19 10:54:28	PSM TEMPLE: Video Signal Lost On Channel D3	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,16:27:31\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN STORE(D3)	PSM TEMPLE: Video Signal Lost On Channel D3	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,16:27:31\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN STORE(D3)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.522257	2026-01-19 17:46:55.522257
140	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvzLm1NHnz443L@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-19 18:21:51	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,23:54:54\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,23:54:54\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:43.461097	2026-01-21 04:27:43.461097
147	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw5JK3zm4z4461@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-19 22:50:09	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,04:23:13\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,04:23:13\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:43.505274	2026-01-21 04:27:43.505274
40	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dqqtY1bzhz1xqk@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-13 00:31:33	PSM TEMPLE: Video Signal Lost On Channel D1	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-13,06:04:33\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)	PSM TEMPLE: Video Signal Lost On Channel D1	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-13,06:04:33\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)	noreply-support@kyro360.com	open	\N	\N	2026-01-13 07:41:00.865163	2026-01-13 07:41:00.865163
46	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dr5ZP1z98z31tS@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-13 10:48:29	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-13,16:21:30\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-13,16:21:30\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-13 16:03:10.69241	2026-01-13 16:03:10.69241
53	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4drWtx18Mgz31tj@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-14 03:34:16	PSM TEMPLE: Video Signal Lost On Channel D36	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-14,09:07:18\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   M ENTRENCE VIEW (D36)	PSM TEMPLE: Video Signal Lost On Channel D36	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-14,09:07:18\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   M ENTRENCE VIEW (D36)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:53.868606	2026-01-19 17:46:53.868606
55	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4drWv63mkgz4444@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-14 03:34:26	PSM TEMPLE: Video Signal Lost On Channel D37	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-14,09:07:28\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BUS STOP VIEW(D37)	PSM TEMPLE: Video Signal Lost On Channel D37	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-14,09:07:28\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BUS STOP VIEW(D37)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:53.939352	2026-01-19 17:46:53.939352
58	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4drZXs4wqCz3yhK@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-14 05:33:49	PSM TEMPLE: Video Signal Lost On Channel D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-14,11:06:51\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 02(D11)	PSM TEMPLE: Video Signal Lost On Channel D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-14,11:06:51\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 02(D11)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:53.975511	2026-01-19 17:46:53.975511
78	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dsWdC6RLjz35pZ@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-15 18:25:51	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-15,23:58:53\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-15,23:58:53\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:54.10831	2026-01-19 17:46:54.10831
100	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvFQ83pykz3ydy@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-18 13:52:16	PSM TEMPLE: Video Signal Lost On Channel D41	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-18,19:25:20\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   PSM STORES(D41)	PSM TEMPLE: Video Signal Lost On Channel D41	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-18,19:25:20\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   PSM STORES(D41)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.411348	2026-01-19 17:46:55.411348
113	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvczP2LmHz3xgx@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-19 04:33:53	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-19,10:06:55\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-19,10:06:55\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.4642	2026-01-19 17:46:55.4642
118	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvXnx46gpz1xmN@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-19 01:25:25	PSM TEMPLE: Video Signal Lost On Channel D17	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,06:58:27\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   Camera 01(D17)	PSM TEMPLE: Video Signal Lost On Channel D17	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,06:58:27\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   Camera 01(D17)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.475181	2026-01-19 17:46:55.475181
131	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvtqS5gsbz1yRC@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-19 14:57:56	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-19,20:30:59\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-19,20:30:59\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.520822	2026-01-19 17:46:55.520822
141	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvzM164dJz3xLX@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-19 18:22:05	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,23:55:07\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,23:55:07\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:43.460104	2026-01-21 04:27:43.460104
146	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw5Hw3SHYz1xtK@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-19 22:49:48	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,04:22:51\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,04:22:51\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:43.492819	2026-01-21 04:27:43.492819
156	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw6335VTgz1xsn@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-19 23:23:43	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,04:56:46\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,04:56:46\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.371784	2026-01-21 04:27:44.371784
44	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dr7Lw3sF1z444M@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-13 12:08:40	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-13,17:41:42\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-13,17:41:42\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-13 16:03:10.694851	2026-01-13 16:03:10.694851
54	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4drWtq6KrQz3yBb@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-14 03:34:11	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-14,09:07:13\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-14,09:07:13\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:53.902357	2026-01-19 17:46:53.902357
63	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4drdH32ckpz1xrn@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-14 07:37:03	PSM TEMPLE: Video Signal Lost On Channel D37	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-14,13:10:05\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BUS STOP VIEW(D37)	PSM TEMPLE: Video Signal Lost On Channel D37	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-14,13:10:05\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BUS STOP VIEW(D37)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:53.996111	2026-01-19 17:46:53.996111
67	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4ds0sb6fb6z1xvD@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-14 22:19:47	PSM TEMPLE: Video Signal Lost On Channel D1	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-15,03:52:49\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)	PSM TEMPLE: Video Signal Lost On Channel D1	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-15,03:52:49\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:54.016501	2026-01-19 17:46:54.016501
70	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4ds2dQ5pMhz444g@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-14 23:39:22	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-15,05:12:24\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-15,05:12:24\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:54.074877	2026-01-19 17:46:54.074877
80	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dsg4l3h0Yz1xrv@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-16 00:01:43	PSM TEMPLE: Video Signal Lost On Channel D1	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-16,05:34:45\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)	PSM TEMPLE: Video Signal Lost On Channel D1	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-16,05:34:45\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:54.156516	2026-01-19 17:46:54.156516
86	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dsyDy1G1Tz2xgd@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-16 11:24:49	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-16,16:57:53\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-16,16:57:53\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:54.795755	2026-01-19 17:46:54.795755
90	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dttyB6pVTz1xmN@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-18 00:00:18	PSM TEMPLE: Video Signal Lost On Channel D1	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-18,05:33:22\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)	PSM TEMPLE: Video Signal Lost On Channel D1	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-18,05:33:22\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.388634	2026-01-19 17:46:55.388634
96	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dtygV2tWBz3ydy@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-18 02:47:50	PSM TEMPLE: Video Signal Lost On Channel D1	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-18,08:20:53\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)	PSM TEMPLE: Video Signal Lost On Channel D1	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-18,08:20:53\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.399886	2026-01-19 17:46:55.399886
104	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dv3910WG2z3ydj@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-18 06:10:12	PSM TEMPLE: Video Signal Lost On Channel D3	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-18,11:43:15\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN STORE(D3)	PSM TEMPLE: Video Signal Lost On Channel D3	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-18,11:43:15\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN STORE(D3)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.44327	2026-01-19 17:46:55.44327
111	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvZLn6WvKz31Y3@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-19 02:35:29	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,08:08:32\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,08:08:32\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.460972	2026-01-19 17:46:55.460972
157	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw63d3hlpz31tl@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-19 23:24:13	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,04:57:16\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,04:57:16\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.402581	2026-01-21 04:27:44.402581
50	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dr1fW2kbwz442k@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-13 07:51:47	PSM TEMPLE: Video Signal Lost On Channel D39	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-13,13:24:48\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   REST ROOM AREA 01(D39)	PSM TEMPLE: Video Signal Lost On Channel D39	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-13,13:24:48\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   REST ROOM AREA 01(D39)	noreply-support@kyro360.com	open	\N	\N	2026-01-13 16:03:10.691781	2026-01-13 16:03:10.691781
56	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4drbl31LThz3xLX@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-14 06:27:43	PSM TEMPLE: Video Signal Lost On Channel D36	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-14,12:00:44\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   M ENTRENCE VIEW (D36)	PSM TEMPLE: Video Signal Lost On Channel D36	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-14,12:00:44\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   M ENTRENCE VIEW (D36)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:53.962335	2026-01-19 17:46:53.962335
79	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dsWfZ2B4Nz1yRD@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-15 18:27:02	PSM TEMPLE: Video Signal Lost On Channel D33 D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-16,00:00:04\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)  IPC(D35)	PSM TEMPLE: Video Signal Lost On Channel D33 D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-16,00:00:04\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)  IPC(D35)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:54.113945	2026-01-19 17:46:54.113945
99	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dt7c36MBZz440g@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-16 18:26:59	PSM TEMPLE: Video Signal Lost On Channel D33 D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-17,00:00:02\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)  IPC(D35)	PSM TEMPLE: Video Signal Lost On Channel D33 D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-17,00:00:02\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)  IPC(D35)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.407258	2026-01-19 17:46:55.407258
109	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvZLf0TNlz3xLX@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-19 02:35:21	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,08:08:25\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,08:08:25\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.450587	2026-01-19 17:46:55.450587
116	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvjP82FpKz31tl@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-19 07:53:00	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,13:26:03\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,13:26:03\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.473727	2026-01-19 17:46:55.473727
125	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvnQh2slNz31tj@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-19 10:54:36	PSM TEMPLE: Video Signal Lost On Channel D4 D7	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,16:27:40\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   ANNATHNA KOODAM(D4)  RO PLANT(D7)	PSM TEMPLE: Video Signal Lost On Channel D4 D7	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,16:27:40\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   ANNATHNA KOODAM(D4)  RO PLANT(D7)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.490889	2026-01-19 17:46:55.490889
126	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvp520tScz1yRG@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-19 11:24:21	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,16:57:25\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,16:57:25\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.518605	2026-01-19 17:46:55.518605
137	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dsMg96xVYz31tr@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-15 12:27:01	PSM TEMPLE: Video Signal Lost On Channel D43	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-15,18:00:04\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   PSM CASH(D43)	PSM TEMPLE: Video Signal Lost On Channel D43	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-15,18:00:04\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   PSM CASH(D43)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:57.103308	2026-01-19 17:46:57.103308
142	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvzM66HDDz31tr@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-19 18:22:10	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,23:55:14\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,23:55:14\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:43.465576	2026-01-21 04:27:43.465576
153	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw5Kb0jNWz31tb@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-19 22:51:14	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,04:24:18\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,04:24:18\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:43.519599	2026-01-21 04:27:43.519599
34	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dqzcB3Rb8z1xqr@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-13 06:19:38	PSM TEMPLE: Video Signal Lost On Channel D36	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-13,11:52:39\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   M ENTRENCE VIEW (D36)	PSM TEMPLE: Video Signal Lost On Channel D36	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-13,11:52:39\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   M ENTRENCE VIEW (D36)	noreply-support@kyro360.com	open	\N	\N	2026-01-13 07:41:00.865163	2026-01-13 07:41:00.865163
45	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dr5BP6qG3z3ydy@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-13 10:31:09	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-13,16:04:11\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-13,16:04:11\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-13 16:03:10.692402	2026-01-13 16:03:10.692402
57	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4drZXc2xY9z1xsM@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-14 05:33:36	PSM TEMPLE: Video Signal Lost On Channel D10	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-14,11:06:37\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)	PSM TEMPLE: Video Signal Lost On Channel D10	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-14,11:06:37\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:53.972111	2026-01-19 17:46:53.972111
76	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dsBL70yc0z3yBb@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-15 05:26:38	PSM TEMPLE: Video Signal Lost On Channel D17	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-15,10:59:41\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   Camera 01(D17)	PSM TEMPLE: Video Signal Lost On Channel D17	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-15,10:59:41\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   Camera 01(D17)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:54.085098	2026-01-19 17:46:54.085098
89	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dtlYc2mV9z1xmN@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-17 18:27:00	PSM TEMPLE: Video Signal Lost On Channel D33 D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-18,00:00:03\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)  IPC(D35)	PSM TEMPLE: Video Signal Lost On Channel D33 D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-18,00:00:03\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)  IPC(D35)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:54.799506	2026-01-19 17:46:54.799506
92	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dtHHL5bcRz30xy@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-17 00:13:02	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-17,05:46:05\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-17,05:46:05\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.393404	2026-01-19 17:46:55.393404
106	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvZLZ6WZ7z3xjQ@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-19 02:35:18	PSM TEMPLE: Video Signal Lost On Channel D1	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,08:08:22\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)	PSM TEMPLE: Video Signal Lost On Channel D1	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,08:08:22\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.449968	2026-01-19 17:46:55.449968
115	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvh5l6S44z35p5@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-19 06:54:35	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-19,12:27:39\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-19,12:27:39\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.473552	2026-01-19 17:46:55.473552
132	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvnQJ1fpxz442T@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-19 10:54:15	PSM TEMPLE: Video Signal Lost On Channel D1	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,16:27:17\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)	PSM TEMPLE: Video Signal Lost On Channel D1	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,16:27:17\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.521923	2026-01-19 17:46:55.521923
143	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvzSj2tszz440d@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-19 18:27:01	PSM TEMPLE: Video Signal Lost On Channel D33 D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,00:00:04\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)  IPC(D35)	PSM TEMPLE: Video Signal Lost On Channel D33 D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,00:00:04\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)  IPC(D35)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:43.466967	2026-01-21 04:27:43.466967
159	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw64R16Y5z35pf@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-19 23:24:54	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,04:57:58\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,04:57:58\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.434981	2026-01-21 04:27:44.434981
164	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw6vy2YkVz31Y3@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-20 00:02:38	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,05:35:40\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,05:35:40\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.616795	2026-01-21 04:27:44.616795
168	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw6wW0BqXz1xmN@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-20 00:03:06	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,05:36:09\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,05:36:09\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.717029	2026-01-21 04:27:44.717029
48	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dr1fc39zkz31tS@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-13 07:51:52	PSM TEMPLE: Video Signal Lost On Channel D40	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-13,13:24:53\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   REST ROOM AREA 02(D40)	PSM TEMPLE: Video Signal Lost On Channel D40	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-13,13:24:53\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   REST ROOM AREA 02(D40)	noreply-support@kyro360.com	open	\N	\N	2026-01-13 16:03:10.691127	2026-01-13 16:03:10.691127
60	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4drblF33fQz3xLX@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-14 06:27:53	PSM TEMPLE: Video Signal Lost On Channel D39 D40	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-14,12:00:55\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   REST ROOM AREA 01(D39)  REST ROOM AREA 02(D40)	PSM TEMPLE: Video Signal Lost On Channel D39 D40	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-14,12:00:55\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   REST ROOM AREA 01(D39)  REST ROOM AREA 02(D40)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:53.980605	2026-01-19 17:46:53.980605
74	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dsBKN2S0Pz440g@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-15 05:26:00	PSM TEMPLE: Video Signal Lost On Channel D43	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-15,10:59:02\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   PSM CASH(D43)	PSM TEMPLE: Video Signal Lost On Channel D43	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-15,10:59:02\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   PSM CASH(D43)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:54.081305	2026-01-19 17:46:54.081305
82	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dsl2m6DYDz442P@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-16 03:00:16	PSM TEMPLE: Video Signal Lost On Channel D1	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-16,08:33:19\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)	PSM TEMPLE: Video Signal Lost On Channel D1	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-16,08:33:19\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:54.327406	2026-01-19 17:46:54.327406
87	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dtYnN6XFXz31tr@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-17 11:06:32	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-17,16:39:35\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-17,16:39:35\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:54.796816	2026-01-19 17:46:54.796816
97	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dtygY0CnZz3xjQ@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-18 02:47:52	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-18,08:20:56\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-18,08:20:56\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.401198	2026-01-19 17:46:55.401198
105	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dv39K0Gdfz1xrv@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-18 06:10:28	PSM TEMPLE: Video Signal Lost On Channel D7	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-18,11:43:31\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   RO PLANT(D7)	PSM TEMPLE: Video Signal Lost On Channel D7	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-18,11:43:31\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   RO PLANT(D7)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.444201	2026-01-19 17:46:55.444201
112	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvgsD14cPz1xrv@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-19 06:43:43	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-19,12:16:47\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-19,12:16:47\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.463517	2026-01-19 17:46:55.463517
122	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvdNL1wp0z1xsn@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-19 04:52:02	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-19,10:25:04\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-19,10:25:04\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.476406	2026-01-19 17:46:55.476406
133	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvjPW6zYnz1xmN@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-19 07:53:19	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,13:26:22\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,13:26:22\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.521719	2026-01-19 17:46:55.521719
144	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw5Hp2M2tz3yBb@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-19 22:49:42	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,04:22:45\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,04:22:45\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:43.476311	2026-01-21 04:27:43.476311
149	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw5KF6NqMz1xrn@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-19 22:50:57	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,04:24:01\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,04:24:01\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:43.511044	2026-01-21 04:27:43.511044
61	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4drbl62HqWz1xy9@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-14 06:27:46	PSM TEMPLE: Video Signal Lost On Channel D37	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-14,12:00:47\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BUS STOP VIEW(D37)	PSM TEMPLE: Video Signal Lost On Channel D37	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-14,12:00:47\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BUS STOP VIEW(D37)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:53.983296	2026-01-19 17:46:53.983296
68	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4ds0sg0CxVz1xrr@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-14 22:19:50	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-15,03:52:52\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-15,03:52:52\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:54.02003	2026-01-19 17:46:54.02003
69	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4ds2dM5Cp2z31tl@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-14 23:39:19	PSM TEMPLE: Video Signal Lost On Channel D1	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-15,05:12:21\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)	PSM TEMPLE: Video Signal Lost On Channel D1	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-15,05:12:21\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:54.071302	2026-01-19 17:46:54.071302
77	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dsWcz0HbPz36ZL@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-15 18:25:38	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-15,23:58:40\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-15,23:58:40\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:54.107838	2026-01-19 17:46:54.107838
94	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dtHHH5C8Rz31tg@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-17 00:12:59	PSM TEMPLE: Video Signal Lost On Channel D1	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-17,05:46:02\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)	PSM TEMPLE: Video Signal Lost On Channel D1	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-17,05:46:02\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.381777	2026-01-19 17:46:55.381777
107	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvMPF3nwTz1xqr@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-18 18:21:53	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-18,23:54:56\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-18,23:54:56\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.449982	2026-01-19 17:46:55.449982
120	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvh300TqQz31Qf@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-19 06:52:11	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-19,12:25:15\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-19,12:25:15\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.475781	2026-01-19 17:46:55.475781
130	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvZLP2mdYz3ydw@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-19 02:35:09	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,08:08:12\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,08:08:12\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.520959	2026-01-19 17:46:55.520959
145	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw5J370Qzz36b0@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-19 22:49:55	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,04:22:59\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,04:22:59\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:43.491986	2026-01-21 04:27:43.491986
154	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw5L14kYsz1xqr@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-19 22:51:37	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,04:24:41\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,04:24:41\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.370092	2026-01-21 04:27:44.370092
158	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw64C1d10z3ydy@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-19 23:24:43	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,04:57:46\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,04:57:46\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.434445	2026-01-21 04:27:44.434445
160	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw6R43d0sz31tS@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-19 23:41:04	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,05:14:07\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,05:14:07\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.435468	2026-01-21 04:27:44.435468
33	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dqvK03MCNz31tr@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-13 03:06:12	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-13,08:39:13\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-13,08:39:13\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	noreply-support@kyro360.com	open	\N	\N	2026-01-13 07:41:00.862807	2026-01-13 07:41:00.862807
42	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dqzbq0JJ4z3yBb@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-13 06:19:18	PSM TEMPLE: Video Signal Lost On Channel D34	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-13,11:52:20\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome(D34)	PSM TEMPLE: Video Signal Lost On Channel D34	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-13,11:52:20\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome(D34)	noreply-support@kyro360.com	open	\N	\N	2026-01-13 07:41:00.897714	2026-01-13 07:41:00.897714
62	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4drdGt5465z31Y3@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-14 07:36:54	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-14,13:09:56\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-14,13:09:56\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:53.986802	2026-01-19 17:46:53.986802
66	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4drvj10MZ4z35p5@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-14 18:27:00	PSM TEMPLE: Video Signal Lost On Channel D33 D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-15,00:00:02\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)  IPC(D35)	PSM TEMPLE: Video Signal Lost On Channel D33 D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-15,00:00:02\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)  IPC(D35)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:54.015662	2026-01-19 17:46:54.015662
72	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4ds71M67rjz1xxQ@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-15 02:56:55	PSM TEMPLE: Video Signal Lost On Channel D1	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-15,08:29:58\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)	PSM TEMPLE: Video Signal Lost On Channel D1	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-15,08:29:58\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:54.078214	2026-01-19 17:46:54.078214
83	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dsl2r585mz1yRD@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-16 03:00:20	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-16,08:33:23\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-16,08:33:23\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:54.32988	2026-01-19 17:46:54.32988
85	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dtlHh2qW8z31tj@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-17 18:14:56	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-17,23:47:59\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-17,23:47:59\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:54.796894	2026-01-19 17:46:54.796894
101	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvFQC4x9jz30xy@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-18 13:52:19	PSM TEMPLE: Video Signal Lost On Channel D43	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-18,19:25:21\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   PSM CASH(D43)	PSM TEMPLE: Video Signal Lost On Channel D43	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-18,19:25:21\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   PSM CASH(D43)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.413626	2026-01-19 17:46:55.413626
124	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvnQR2Zshz2xgf@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-19 10:54:23	PSM TEMPLE: Video Signal Lost On Channel D2	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,16:27:26\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   Camera 01(D2)	PSM TEMPLE: Video Signal Lost On Channel D2	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,16:27:26\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   Camera 01(D2)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.479442	2026-01-19 17:46:55.479442
128	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvp5Q3gV4z1yT2@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-19 11:24:42	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,16:57:46\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,16:57:46\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.519788	2026-01-19 17:46:55.519788
136	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvjPP3MLsz36dH@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-19 07:53:13	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,13:26:16\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,13:26:16\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.69775	2026-01-19 17:46:55.69775
138	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvXp374VRz440d@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-19 01:25:31	PSM TEMPLE: Video Signal Lost On Channel D32	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,06:58:33\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   Camera 01(D32)	PSM TEMPLE: Video Signal Lost On Channel D32	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-19,06:58:33\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   Camera 01(D32)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:57.103234	2026-01-19 17:46:57.103234
148	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw5Jr1l5Pz36b0@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-19 22:50:36	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,04:23:40\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,04:23:40\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:43.506391	2026-01-21 04:27:43.506391
169	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw6wf6Fr9z31tr@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-20 00:03:14	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,05:36:18\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,05:36:18\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.719347	2026-01-21 04:27:44.719347
65	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4drnHq4wMXz36d7@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-14 13:38:15	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-14,19:11:17\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-14,19:11:17\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:53.999918	2026-01-19 17:46:53.999918
71	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4ds71Q6XSFz1xrr@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-15 02:56:58	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-15,08:30:01\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-15,08:30:01\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:54.075982	2026-01-19 17:46:54.075982
91	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dt7Yx0x4jz1yRC@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-16 18:25:08	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-16,23:58:11\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-16,23:58:11\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.38984	2026-01-19 17:46:55.38984
98	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dv38t2Sl9z35ps@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-18 06:10:06	PSM TEMPLE: Video Signal Lost On Channel D2	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-18,11:43:08\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   Camera 01(D2)	PSM TEMPLE: Video Signal Lost On Channel D2	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-18,11:43:08\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   Camera 01(D2)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.405349	2026-01-19 17:46:55.405349
108	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvFts13b4z1xsM@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-18 14:13:40	PSM TEMPLE: Video Signal Lost On Channel D40	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-18,19:46:43\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   REST ROOM AREA 02(D40)	PSM TEMPLE: Video Signal Lost On Channel D40	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-18,19:46:43\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   REST ROOM AREA 02(D40)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.450274	2026-01-19 17:46:55.450274
119	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvhGh4VSxz1xyq@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-19 07:02:20	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-19,12:35:23\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-19,12:35:23\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.475062	2026-01-19 17:46:55.475062
139	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvFwc4BJtz1xtK@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-18 14:15:12	PSM TEMPLE: Video Signal Lost On Channel D41	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-18,19:48:15\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   PSM STORES(D41)	PSM TEMPLE: Video Signal Lost On Channel D41	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-18,19:48:15\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   PSM STORES(D41)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:57.104719	2026-01-19 17:46:57.104719
150	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw5KK6NDbz3ydy@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-19 22:51:01	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,04:24:05\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,04:24:05\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:43.512032	2026-01-21 04:27:43.512032
161	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw6RG5PSKz31tS@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-19 23:41:14	PSM TEMPLE: Video Signal Lost On Channel D1	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,05:14:18\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)	PSM TEMPLE: Video Signal Lost On Channel D1	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,05:14:18\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.578415	2026-01-21 04:27:44.578415
162	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw6RT0FNBz31tk@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-19 23:41:24	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,05:14:28\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,05:14:28\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.612641	2026-01-21 04:27:44.612641
165	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw6RK5bLjz31Qf@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-19 23:41:17	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,05:14:21\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,05:14:21\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.617386	2026-01-21 04:27:44.617386
166	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw6w81N9lz30xy@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-20 00:02:48	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,05:35:51\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,05:35:51\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.70998	2026-01-21 04:27:44.70998
117	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dv9r42Gzmz440g@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-18 11:11:00	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-18,16:44:02\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-18,16:44:02\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.47475	2026-01-19 17:46:55.47475
129	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dvsHd3txWz2xrK@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-19 13:48:45	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-19,19:21:47\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-19,19:21:47\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-19 17:46:55.520383	2026-01-19 17:46:55.520383
151	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw5K849lCz1xvD@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-19 22:50:52	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,04:23:56\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,04:23:56\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:43.514126	2026-01-21 04:27:43.514126
155	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw5Kv3jVvz1xqr@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-19 22:51:31	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,04:24:35\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,04:24:35\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.370963	2026-01-21 04:27:44.370963
163	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw6vn0jYqz442v@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-20 00:02:28	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,05:35:31\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,05:35:31\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.615736	2026-01-21 04:27:44.615736
170	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw6ww1Zhmz35nd@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-20 00:03:28	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,05:36:31\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,05:36:31\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.733254	2026-01-21 04:27:44.733254
171	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw6x952Z4z3yBb@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-20 00:03:41	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,05:36:44\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,05:36:44\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.734332	2026-01-21 04:27:44.734332
173	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw6xV0TZQz1xmN@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-20 00:03:57	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,05:37:01\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,05:37:01\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.744946	2026-01-21 04:27:44.744946
174	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw6xZ1rqNz35nd@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-20 00:04:02	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,05:37:05\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,05:37:05\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.746255	2026-01-21 04:27:44.746255
175	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw6xj2v8Yz1xrn@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-20 00:04:09	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,05:37:12\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,05:37:12\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.74899	2026-01-21 04:27:44.74899
176	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw6y26F53z2xgf@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-20 00:04:26	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,05:37:30\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,05:37:30\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.757994	2026-01-21 04:27:44.757994
179	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw7qz1jBWz31Kn@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-20 00:44:15	PSM TEMPLE: Video Signal Lost On Channel D40	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,06:17:18\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   REST ROOM AREA 02(D40)	PSM TEMPLE: Video Signal Lost On Channel D40	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,06:17:18\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   REST ROOM AREA 02(D40)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.771777	2026-01-21 04:27:44.771777
180	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw9Pt1yXcz35pT@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-20 01:55:14	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,07:28:17\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,07:28:17\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.912729	2026-01-21 04:27:44.912729
187	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dwBVQ1YDNz1xsy@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-20 02:44:13	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,08:17:17\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,08:17:17\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.919971	2026-01-21 04:27:44.919971
196	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dwTXd5SFJz35pT@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-20 14:02:09	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,19:35:13\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,19:35:13\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.93444	2026-01-21 04:27:44.93444
204	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dwbQh2pt8z1ySv@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-20 18:27:24	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,00:00:28\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,00:00:28\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.94313	2026-01-21 04:27:44.94313
188	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dwBhy27jLz30xy@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-20 02:53:22	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,08:26:25\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,08:26:25\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.921892	2026-01-21 04:27:44.921892
197	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dwTXl41Cjz31tb@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-20 14:02:15	PSM TEMPLE: Video Signal Lost On Channel D35 D39	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,19:35:19\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)  REST ROOM AREA 01(D39)	PSM TEMPLE: Video Signal Lost On Channel D35 D39	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,19:35:19\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)  REST ROOM AREA 01(D39)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.937202	2026-01-21 04:27:44.937202
207	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dwkGt3gxrz1xxQ@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-20 23:36:06	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,05:09:09\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,05:09:09\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.948627	2026-01-21 04:27:44.948627
189	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dwBjR2DRBz31Qf@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-20 02:53:47	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,08:26:51\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,08:26:51\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.923712	2026-01-21 04:27:44.923712
206	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dwkGd4149z443Z@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-20 23:35:53	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,05:08:56\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,05:08:56\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.944642	2026-01-21 04:27:44.944642
209	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dwpQj17m1z3ygc@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-21 02:43:08	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,08:16:12\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,08:16:12\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.94984	2026-01-21 04:27:44.94984
213	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dwrS83Wjcz31Qf@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-21 04:14:32	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,09:47:37\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,09:47:37\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.954492	2026-01-21 04:27:44.954492
215	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dw7rB2PKNz31tk@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-20 00:44:26	PSM TEMPLE: Video Signal Lost On Channel D32	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,06:17:30\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   Camera 01(D32)	PSM TEMPLE: Video Signal Lost On Channel D32	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,06:17:30\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   Camera 01(D32)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:48.541934	2026-01-21 04:27:48.541934
190	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dwMwW0LF2z2xgf@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-20 09:48:58	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,15:22:02\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,15:22:02\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.929024	2026-01-21 04:27:44.929024
199	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dwTcr2TrGz31Kn@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-20 14:05:48	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,19:38:52\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,19:38:52\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.940891	2026-01-21 04:27:44.940891
214	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dwrSJ0yc3z3yBb@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-21 04:14:39	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,09:47:44\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,09:47:44\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.96527	2026-01-21 04:27:44.96527
191	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dwNYy0tqMz31tj@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-20 10:17:57	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,15:51:01\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,15:51:01\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.929714	2026-01-21 04:27:44.929714
201	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dwTd56tqgz30xy@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-20 14:06:01	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,19:39:05\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,19:39:05\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.942137	2026-01-21 04:27:44.942137
211	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dwpR426Tpz31Qk@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-21 02:43:28	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,08:16:32\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,08:16:32\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.952852	2026-01-21 04:27:44.952852
192	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dwNpK63H1z31tr@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-20 10:28:41	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,16:01:45\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-20,16:01:45\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.931512	2026-01-21 04:27:44.931512
200	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dwR8v4wQkz1xtK@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-20 12:14:55	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,17:47:59\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,17:47:59\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.942119	2026-01-21 04:27:44.942119
193	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dwR9J2sVqz445J@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-20 12:15:16	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,17:48:20\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,17:48:20\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.93207	2026-01-21 04:27:44.93207
203	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dwbQq3PFdz445s@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-20 18:27:31	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,00:00:34\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,00:00:34\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.942518	2026-01-21 04:27:44.942518
194	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dwR985WSNz1yRM@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-20 12:15:08	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,17:48:12\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,17:48:12\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.932537	2026-01-21 04:27:44.932537
202	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dwbQR4lmvz35p5@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-20 18:27:11	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,00:00:14\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,00:00:14\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.942136	2026-01-21 04:27:44.942136
210	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dwpQy6GgKz31Qk@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-21 02:43:22	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,08:16:26\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,08:16:26\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.952396	2026-01-21 04:27:44.952396
195	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dwTXN28hzz3ydy@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-20 14:01:56	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,19:34:59\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,19:34:59\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.932517	2026-01-21 04:27:44.932517
205	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dwTdD0sVzz31tg@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-20 14:06:07	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,19:39:12\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,19:39:12\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.943471	2026-01-21 04:27:44.943471
212	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dwrRv2sDzz31tk@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-21 04:14:19	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,09:47:23\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,09:47:23\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.953327	2026-01-21 04:27:44.953327
198	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dwTXn659Fz445s@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-20 14:02:17	PSM TEMPLE: Video Signal Lost On Channel D40	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,19:35:20\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   REST ROOM AREA 02(D40)	PSM TEMPLE: Video Signal Lost On Channel D40	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-20,19:35:20\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   REST ROOM AREA 02(D40)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.937615	2026-01-21 04:27:44.937615
208	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dwkH01mnnz1xyX@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-20 23:36:12	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,05:09:16\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,05:09:16\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 04:27:44.949287	2026-01-21 04:27:44.949287
216	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dwt1Y4YDZz1xmN@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-21 05:25:05	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-21,10:58:09\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-21,10:58:09\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-21 05:30:02.029722	2026-01-21 05:30:02.029722
217	\N	\N	\N	<1768992870973833412.f3e81d99-4453-4379-9878-668514ce7823@email.hostinger.com>	4431612948434682	general	low	\N	2026-01-21 10:54:30	Get started with business email	Welcome to Hostinger Email!\n\n  ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏  \n﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿\n͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏\n  ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏  \n﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿\n͏   ﻿ ͏   ﻿ ͏   ﻿ ͏\n\n\n\n \n\n \n\n \n\nHostinger\n[https://ci4.googleusercontent.com/proxy/AdlP0pdiMnNGs9klmnggkVb3Lbp4Ylx3cQeIigXRqnL9XT8qibDYdGd3Z-BN6wcrvbdA8UMIPIoRydZTLvBbBjaDmeQk4gNVHMan2b3s23_WaBx8aUMxveG1IcoKhSwIg4kkj9dPchjj04E_7gZxboqmv_NBFdTz6X-xqSiwgBgqiiLLz0qeAEGavnk=s0-d-e1-ft#https://iiizsw.stripocdn.email/content/guids/CABINET_54a8087598d4843b18da83e147c9fc7d/images/hostingerlogotypeprimary.png]https://hostinger.com\nThree. Two. Online\n\n \n\n \n\n \n\n \n\n \n\n \n\nGet started with business email Send yourself a test email to check that your\nnew email address works as it should.\n\n \n\n \n\n \n\n \n\n \n\n \n\nClick Compose in your email app\n\n \n\n \n\n \n\n \n\n[https://iiizsw.stripocdn.email/content/guids/CABINET_fd419513847235998cf9608db723167f/images/planboost.png]\n\n \n\n \n\n \n\n \n\nHostinger email works everywhere you do Outlook, Gmail, Apple Mail or\nThunderbird.\nSmartphone or laptop. Windows or Mac.\nSet up your email on all devices and apps you use daily. \n\nConnect apps & devices\n[https://support.hostinger.com/en/articles/4305847-set-up-hostinger-email-on-your-applications-and-devices]\n\n \n\n \n\n \n\n \n\n \n\n \n\nHostinger\n[https://ci4.googleusercontent.com/proxy/jYO-lXkBsZDpdhA8Im0oxLdqq_p3askhXe_kQzGmXlHhnnaz5JTE0Ic7akM8b6M4OEjVBGwkJFa5QKyb6hTLzDH-GXOJdqg9zMBuYfD_xCJiml7gQsvT4qoGyaSyHvMBrVHDgXDG0u8JDXUHjKaI6jHiSr-g5_ylGbFPGbnS7zoi6Xwb=s0-d-e1-ft#https://iiizsw.stripocdn.email/content/guids/CABINET_044056145dca2e4f00069c0c446e083c/images/4431612948434682.png]https://hostinger.com\n\n \n\nYou have received this email because you are registered at Hostinger, to ensure\nthe implementati	Get started with business email	Welcome to Hostinger Email!\n\n  ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏  \n﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿\n͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏\n  ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏  \n﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿ ͏   ﻿\n͏   ﻿ ͏   ﻿ ͏   ﻿ ͏\n\n\n\n \n\n \n\n \n\nHostinger\n[https://ci4.googleusercontent.com/proxy/AdlP0pdiMnNGs9klmnggkVb3Lbp4Ylx3cQeIigXRqnL9XT8qibDYdGd3Z-BN6wcrvbdA8UMIPIoRydZTLvBbBjaDmeQk4gNVHMan2b3s23_WaBx8aUMxveG1IcoKhSwIg4kkj9dPchjj04E_7gZxboqmv_NBFdTz6X-xqSiwgBgqiiLLz0qeAEGavnk=s0-d-e1-ft#https://iiizsw.stripocdn.email/content/guids/CABINET_54a8087598d4843b18da83e147c9fc7d/images/hostingerlogotypeprimary.png]https://hostinger.com\nThree. Two. Online\n\n \n\n \n\n \n\n \n\n \n\n \n\nGet started with business email Send yourself a test email to check that your\nnew email address works as it should.\n\n \n\n \n\n \n\n \n\n \n\n \n\nClick Compose in your email app\n\n \n\n \n\n \n\n \n\n[https://iiizsw.stripocdn.email/content/guids/CABINET_fd419513847235998cf9608db723167f/images/planboost.png]\n\n \n\n \n\n \n\n \n\nHostinger email works everywhere you do Outlook, Gmail, Apple Mail or\nThunderbird.\nSmartphone or laptop. Windows or Mac.\nSet up your email on all devices and apps you use daily. \n\nConnect apps & devices\n[https://support.hostinger.com/en/articles/4305847-set-up-hostinger-email-on-your-applications-and-devices]\n\n \n\n \n\n \n\n \n\n \n\n \n\nHostinger\n[https://ci4.googleusercontent.com/proxy/jYO-lXkBsZDpdhA8Im0oxLdqq_p3askhXe_kQzGmXlHhnnaz5JTE0Ic7akM8b6M4OEjVBGwkJFa5QKyb6hTLzDH-GXOJdqg9zMBuYfD_xCJiml7gQsvT4qoGyaSyHvMBrVHDgXDG0u8JDXUHjKaI6jHiSr-g5_ylGbFPGbnS7zoi6Xwb=s0-d-e1-ft#https://iiizsw.stripocdn.email/content/guids/CABINET_044056145dca2e4f00069c0c446e083c/images/4431612948434682.png]https://hostinger.com\n\n \n\nYou have received this email because you are registered at Hostinger, to ensure\nthe implementation of our Terms of Service and (or) for other legitimate\nmatters.\n\nPrivacy Policy [https://hostinger.com /privacy]\n\n© 2004–2025 Hostinger International Ltd.	team@email.hostinger.com	unmatched	\N	\N	2026-01-21 11:00:01.707983	2026-01-21 11:00:01.707983
218	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dx2Tl4y2Dz31tl@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-21 11:46:35	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,17:19:39\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,17:19:39\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 11:55:25.02786	2026-01-21 11:55:25.02786
219	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dx2V73PSHz3xLX@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-21 11:46:55	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,17:19:59\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,17:19:59\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 11:55:25.082461	2026-01-21 11:55:25.082461
220	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dx2V01dcfz1xrr@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-21 11:46:48	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,17:19:51\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,17:19:51\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 11:55:25.270206	2026-01-21 11:55:25.270206
221	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dx2ZL4TJ4z31tS@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-21 11:50:34	PSM TEMPLE: Video Signal Lost On Channel D10	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,17:23:39\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)	PSM TEMPLE: Video Signal Lost On Channel D10	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,17:23:39\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 11:55:25.277128	2026-01-21 11:55:25.277128
222	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dx2Zc74cmz31tk@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-21 11:50:48	PSM TEMPLE: Video Signal Lost On Channel D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,17:23:53\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 02(D11)	PSM TEMPLE: Video Signal Lost On Channel D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,17:23:53\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 02(D11)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 11:55:25.279105	2026-01-21 11:55:25.279105
223	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dx7ls6d1Hz445t@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-21 15:44:09	PSM TEMPLE: Video Signal Lost On Channel D37	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,21:17:13\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BUS STOP VIEW(D37)	PSM TEMPLE: Video Signal Lost On Channel D37	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,21:17:13\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BUS STOP VIEW(D37)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 15:45:01.789769	2026-01-21 15:45:01.789769
224	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dx7lK3FHbz3yhK@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-21 15:43:41	PSM TEMPLE: Video Signal Lost On Channel D24	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,21:16:44\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   Camera 01(D24)	PSM TEMPLE: Video Signal Lost On Channel D24	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,21:16:44\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   Camera 01(D24)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 15:45:01.791453	2026-01-21 15:45:01.791453
225	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dx7lf0mm0z1y1D@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-21 15:43:57	PSM TEMPLE: Video Signal Lost On Channel D36	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,21:17:01\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   M ENTRENCE VIEW (D36)	PSM TEMPLE: Video Signal Lost On Channel D36	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,21:17:01\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   M ENTRENCE VIEW (D36)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 15:45:01.792328	2026-01-21 15:45:01.792328
226	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dx7lX3S2dz444p@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-21 15:43:52	PSM TEMPLE: Video Signal Lost On Channel D34	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,21:16:56\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome(D34)	PSM TEMPLE: Video Signal Lost On Channel D34	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,21:16:56\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome(D34)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 15:45:01.793605	2026-01-21 15:45:01.793605
227	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dx7vR1lc5z1xqr@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-21 15:50:43	PSM TEMPLE: Video Signal Lost On Channel D37	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,21:23:47\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BUS STOP VIEW(D37)	PSM TEMPLE: Video Signal Lost On Channel D37	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,21:23:47\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BUS STOP VIEW(D37)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 16:00:01.650528	2026-01-21 16:00:01.650528
228	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dx7ts6HsFz1xrM@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-21 15:50:13	PSM TEMPLE: Video Signal Lost On Channel D24	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,21:23:17\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   Camera 01(D24)	PSM TEMPLE: Video Signal Lost On Channel D24	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,21:23:17\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   Camera 01(D24)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 16:00:01.655696	2026-01-21 16:00:01.655696
229	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dx7vC2Pq6z445r@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-21 15:50:31	PSM TEMPLE: Video Signal Lost On Channel D36	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,21:23:35\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   M ENTRENCE VIEW (D36)	PSM TEMPLE: Video Signal Lost On Channel D36	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,21:23:35\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   M ENTRENCE VIEW (D36)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 16:00:01.693967	2026-01-21 16:00:01.693967
230	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dx7v55TgPz1yRN@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-21 15:50:25	PSM TEMPLE: Video Signal Lost On Channel D34	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,21:23:30\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome(D34)	PSM TEMPLE: Video Signal Lost On Channel D34	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,21:23:30\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome(D34)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 16:00:01.696863	2026-01-21 16:00:01.696863
231	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dx8SS1QbNz30xy@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-21 16:15:52	PSM TEMPLE: Video Signal Lost On Channel D24	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,21:48:56\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   Camera 01(D24)	PSM TEMPLE: Video Signal Lost On Channel D24	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,21:48:56\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   Camera 01(D24)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 16:30:01.689135	2026-01-21 16:30:01.689135
232	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dx8T25H53z31tr@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-21 16:16:22	PSM TEMPLE: Video Signal Lost On Channel D37	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,21:49:26\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BUS STOP VIEW(D37)	PSM TEMPLE: Video Signal Lost On Channel D37	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,21:49:26\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BUS STOP VIEW(D37)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 16:30:01.692264	2026-01-21 16:30:01.692264
233	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dx8Sg3Xq6z1xrr@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-21 16:16:03	PSM TEMPLE: Video Signal Lost On Channel D34	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,21:49:07\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome(D34)	PSM TEMPLE: Video Signal Lost On Channel D34	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,21:49:07\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome(D34)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 16:30:01.694669	2026-01-21 16:30:01.694669
234	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dx8Sm2qS9z1y1D@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-21 16:16:08	PSM TEMPLE: Video Signal Lost On Channel D36	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,21:49:12\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   M ENTRENCE VIEW (D36)	PSM TEMPLE: Video Signal Lost On Channel D36	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,21:49:12\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   M ENTRENCE VIEW (D36)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 16:30:01.695461	2026-01-21 16:30:01.695461
252	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dxYFl3v9Vz3ydy@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-22 07:52:59	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-22,13:26:03\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-22,13:26:03\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-22 11:15:57.482665	2026-01-22 11:15:57.482665
235	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dxBtn10wtz1xrv@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-21 18:05:20	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,23:38:24\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,23:38:24\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 18:15:01.691722	2026-01-21 18:15:01.691722
236	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dxBv96NKQz35yK@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-21 18:05:41	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,23:38:45\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,23:38:45\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 18:15:01.691724	2026-01-21 18:15:01.691724
237	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dxBv22y5lz3ydy@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-21 18:05:34	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,23:38:37\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-21,23:38:37\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 18:15:01.6932	2026-01-21 18:15:01.6932
238	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dxCMk4pKzz3yhK@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-21 18:26:58	PSM TEMPLE: Video Signal Lost On Channel D33 D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-22,00:00:02\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)  IPC(D35)	PSM TEMPLE: Video Signal Lost On Channel D33 D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-22,00:00:02\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)  IPC(D35)	noreply-support@kyro360.com	open	\N	\N	2026-01-21 18:30:01.637633	2026-01-21 18:30:01.637633
239	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dxKb80dNRz1xmN@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-21 23:07:15	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-22,04:40:19\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-22,04:40:19\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	noreply-support@kyro360.com	open	\N	\N	2026-01-22 11:15:57.37255	2026-01-22 11:15:57.37255
241	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dxG7N4hNXz1xxQ@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-21 20:31:28	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-22,02:04:32\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-22,02:04:32\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-22 11:15:57.373927	2026-01-22 11:15:57.373927
242	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dxKbL09ZGz36d6@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-21 23:07:25	PSM TEMPLE: Video Signal Lost On Channel D1	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-22,04:40:30\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)	PSM TEMPLE: Video Signal Lost On Channel D1	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-22,04:40:30\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)	noreply-support@kyro360.com	open	\N	\N	2026-01-22 11:15:57.379268	2026-01-22 11:15:57.379268
240	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dxG772LLWz3yhK@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-21 20:31:15	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-22,02:04:19\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-22,02:04:19\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	noreply-support@kyro360.com	open	\N	\N	2026-01-22 11:15:57.378484	2026-01-22 11:15:57.378484
243	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dxG7V2yVgz3xLX@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-21 20:31:34	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-22,02:04:38\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-22,02:04:38\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	noreply-support@kyro360.com	open	\N	\N	2026-01-22 11:15:57.380139	2026-01-22 11:15:57.380139
244	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dxKbX57C6z440d@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-21 23:07:36	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-22,04:40:40\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-22,04:40:40\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	noreply-support@kyro360.com	open	\N	\N	2026-01-22 11:15:57.474816	2026-01-22 11:15:57.474816
245	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dxKbP0svMz31tl@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-21 23:07:28	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-22,04:40:33\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-22,04:40:33\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-22 11:15:57.475698	2026-01-22 11:15:57.475698
246	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dxQH36Hsvz3ydy@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-22 02:38:39	PSM TEMPLE: Video Signal Lost On Channel D1	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-22,08:11:43\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)	PSM TEMPLE: Video Signal Lost On Channel D1	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-22,08:11:43\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   KITCHEN(D1)	noreply-support@kyro360.com	open	\N	\N	2026-01-22 11:15:57.476561	2026-01-22 11:15:57.476561
247	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dxQH70Kgxz3ydy@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-22 02:38:42	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-22,08:11:46\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-22,08:11:46\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-22 11:15:57.477429	2026-01-22 11:15:57.477429
248	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dxS2p5NKjz440g@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-22 03:58:10	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-22,09:31:14\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-22,09:31:14\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	noreply-support@kyro360.com	open	\N	\N	2026-01-22 11:15:57.478376	2026-01-22 11:15:57.478376
249	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dxS336cdLz3yBb@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-22 03:58:23	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-22,09:31:28\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-22,09:31:28\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-22 11:15:57.479339	2026-01-22 11:15:57.479339
250	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dxS3C3qvVz1yT2@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-22 03:58:31	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-22,09:31:35\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-22,09:31:35\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	noreply-support@kyro360.com	open	\N	\N	2026-01-22 11:15:57.480857	2026-01-22 11:15:57.480857
251	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dxbqx1Rfpz3ydy@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-22 09:49:16	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-22,15:22:21\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-22,15:22:21\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-22 11:15:57.481796	2026-01-22 11:15:57.481796
253	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dxYFQ0s6Vz1xyX@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-22 07:52:41	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-22,13:25:45\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-22,13:25:45\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-22 11:15:57.48451	2026-01-22 11:15:57.48451
254	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dxQHF5vkgz1xxx@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-22 02:38:49	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-22,08:11:53\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-22,08:11:53\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	noreply-support@kyro360.com	open	\N	\N	2026-01-22 11:15:57.49157	2026-01-22 11:15:57.49157
255	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dxfC14SNNz445J@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	general	low	\N	2026-01-22 11:35:57	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-22,17:09:01\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	PSM TEMPLE: Illegal Login	EVENT TYPE:    Illegal Login\nEVENT TIME:    2026-01-22,17:09:01\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU	noreply-support@kyro360.com	open	\N	\N	2026-01-22 11:45:01.807421	2026-01-22 11:45:01.807421
256	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dxfpp5S7tz1xxx@fr-int-smtpout20.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-22 12:03:30	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-22,17:36:35\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	PSM TEMPLE: Video Signal Lost On Channel D35	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-22,17:36:35\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPC(D35)	noreply-support@kyro360.com	open	\N	\N	2026-01-22 12:15:01.728296	2026-01-22 12:15:01.728296
257	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dxfph4vxKz3ydy@de-fra-smtpout4.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-22 12:03:24	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-22,17:36:29\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	PSM TEMPLE: Video Signal Lost On Channel D33	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-22,17:36:29\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   BACK CAR PARKING (D33)	noreply-support@kyro360.com	open	\N	\N	2026-01-22 12:15:01.729505	2026-01-22 12:15:01.729505
258	1	2	39266a6e-f373-4766-adfc-48f4cd3295ec	<4dxfpQ5JwLz36dF@fr-int-smtpout28.hostinger.io>	1620231012CCRRAH0293138WCVU	video_loss	low	\N	2026-01-22 12:03:10	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-22,17:36:15\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	PSM TEMPLE: Video Signal Lost On Channel D10 D11	EVENT TYPE:    Video Signal Lost\nEVENT TIME:    2026-01-22,17:36:15\nNVR NAME:      PSM TEMPLE\nNVR S/N:       1620231012CCRRAH0293138WCVU\nCAMERA NAME(NUM):   IPdome 01(D10)  IPdome 02(D11)	noreply-support@kyro360.com	open	\N	\N	2026-01-22 12:15:01.731507	2026-01-22 12:15:01.731507
\.


--
-- Data for Name: nvrs; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.nvrs (id, serial_number, brand, model, customer_id, provider_id, installed_at, notes, created_at, updated_at) FROM stdin;
1	1620231012CCRRAH0293138WCVU	HikVision	PSM TEMPLE	39266a6e-f373-4766-adfc-48f4cd3295ec	2	2026-01-10 00:00:00	psm	2026-01-11 17:35:09.871706	2026-01-11 17:38:28.532
\.


--
-- Data for Name: order_items; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.order_items (id, order_id, product_id, quantity) FROM stdin;
1	1	4	1
2	1	2	2
3	2	10	1
4	2	9	1
5	3	2	1
6	3	1	1
\.


--
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.orders (id, user_id, status, total, created_at, user_type, payment_method, payment_status, ccavenue_order_id, ccavenue_tracking_id, ccavenue_bank_ref_no, billing_name, billing_email, billing_phone, billing_address, billing_city, billing_state, billing_zip) FROM stdin;
3	39266a6e-f373-4766-adfc-48f4cd3295ec	processing	17000	2026-01-04 16:54:27.671214	customer	sandbox_test	paid	ORD1767545667670DVVC6N	SANDBOX_1767545672935	TEST_1767545672935	Karthick	karthickdac@hotmail.com	7358337470	no44 dgl	Dindigul	Tamil Nadu	624001
2	39266a6e-f373-4766-adfc-48f4cd3295ec	delivered	17000	2026-01-04 16:51:56.743767	customer	\N	paid	ORD17675455167424ADLHE	\N	\N	Karthick	karthickdac@hotmail.com	7358337470	no44 dgl	Dindigul	Tamil Nadu	624001
1	39266a6e-f373-4766-adfc-48f4cd3295ec	delivered	26500	2026-01-04 16:32:13.345072	customer	\N	paid	ORD1767544333344NEI94V	\N	\N	Karthick	karthickdac@hotmail.com	7358337470	no44 dgl	Dindigul	Tamil Nadu	624001
\.


--
-- Data for Name: partner_subscriptions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.partner_subscriptions (id, provider_id, plan_id, start_date, end_date, status, auto_renew, payment_reference, cancelled_at, cancellation_reason, created_at) FROM stdin;
1	2	2	2026-01-04 18:17:01.064151	2026-04-04 18:17:01.063	cancelled	f	\N	2026-01-12 13:10:26.23	cancel	2026-01-04 18:17:01.064151
2	2	1	2026-01-12 13:25:39.485518	2027-01-12 13:25:39.483	active	f	\N	\N	\N	2026-01-12 13:25:39.485518
\.


--
-- Data for Name: payout_requests; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.payout_requests (id, wallet_id, provider_id, amount, status, bank_account_name, bank_account_number, bank_ifsc, upi_id, payment_method, processed_by, processed_at, transaction_reference, rejection_reason, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: product_brands; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.product_brands (id, name, is_active) FROM stdin;
\.


--
-- Data for Name: product_categories; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.product_categories (id, name, is_active) FROM stdin;
\.


--
-- Data for Name: products; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.products (id, name, description, image_url, brand, category, customer_price, partner_price, in_stock) FROM stdin;
1	HD CCTV Camera	1080p Night Vision Camera	https://via.placeholder.com/150	\N	\N	5000	5000	t
2	DVR System 8 Channel	Supports 8 cameras with 1TB HDD	https://via.placeholder.com/150	\N	\N	12000	12000	t
4	Hikvision 2MP Dome Camera	Indoor dome camera with IR night vision up to 30m	\N	Hikvision	Dome Cameras	2500	2000	t
5	Hikvision 4MP Bullet Camera	Outdoor bullet camera with IP67 weatherproof rating	\N	Hikvision	Bullet Cameras	4500	3600	t
6	CP Plus 2MP HD Camera	Full HD camera with wide angle lens	\N	CP Plus	Dome Cameras	1800	1400	t
7	CP Plus 4 Channel DVR	4 Channel Digital Video Recorder with 1TB HDD	\N	CP Plus	DVR/NVR	5500	4400	t
8	Dahua 8 Channel NVR	8 Channel Network Video Recorder with PoE	\N	Dahua	DVR/NVR	12000	9600	t
9	Hikvision 8MP 4K Camera	Ultra HD 4K resolution with ColorVu technology	\N	Hikvision	Bullet Cameras	8500	6800	t
10	CP Plus 16 Channel DVR	16 Channel DVR with H.265+ compression	\N	CP Plus	DVR/NVR	8500	6800	t
11	Dahua 2MP PTZ Camera	Pan Tilt Zoom camera with 25x optical zoom	\N	Dahua	PTZ Cameras	15000	12000	t
12	Hikvision 1TB Surveillance HDD	Western Digital Purple surveillance grade HDD	\N	Hikvision	Accessories	3500	2800	t
13	Cat6 Network Cable 305m	High quality Cat6 cable for IP cameras	\N	Generic	Accessories	4000	3200	t
14	12V 5A SMPS Power Supply	Switch mode power supply for CCTV cameras	\N	Generic	Accessories	350	280	t
15	BNC Connector Pack (100pcs)	Crimp type BNC connectors for coaxial cable	\N	Generic	Accessories	800	640	t
\.


--
-- Data for Name: provider_reviews; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.provider_reviews (id, provider_id, customer_id, rating, comment, created_at) FROM stdin;
\.


--
-- Data for Name: providers; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.providers (id, user_id, bio, rating, is_available, subscription_active, shop_name, shop_address, shop_district, shop_city, shop_pin_code, shop_contact, shop_photo, request_types, service_types, owner_name, is_verified, gst_number) FROM stdin;
1	126217f7-a7c6-4919-b72b-ab572ad60bdd	Expert CCTV installer with 10 years experience	4.8	t	t	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	f	\N
2	98c05258-7a35-444b-b7ea-904485997798	\N	0	t	t	Visual Defence	Vip Complex	Dindigul	Dindigul	624001	7010923391	data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAfQAAAH0CAYAAADL1t+KAAIOWGNhQlgAAg5YanVtYgAAAB5qdW1kYzJwYQARABCAAACqADibcQNjMnBhAAACDjJqdW1iAAAAR2p1bWRjMm1hABEAEIAAAKoAOJtxA3Vybjp1dWlkOmY3ZmU0ODNkLTNlZjYtNDgwMS05MWUzLTI3NWRhNjRjNzBkZgAAAeBUanVtYgAAAClqdW1kYzJhcwARABCAAACqADibcQNjMnBhLmFzc2VydGlvbnMAAAHepWp1bWIAAAAyanVtZEDLDDK7ikidpwsq1vR/Q2kDYzJwYS50aHVtYm5haWwuY2xhaW0ucG5nAAAAABNiZmRiAGltYWdlL3BuZwAAAd5YYmlkYolQTkcNChoKAAAADUlIRFIAAAH0AAAB9AgGAAAAy9bfigAB3hdJREFUeAHtwAOgJFmWxvH/d+6NyMyncktjrm3btm3btm3btm1pjJ6WSq+eMjMi7vl2t2p6poc7a9Wv3vSYtzP/QWxjmweKCJ6TAAOAEkj+bYQNOPi3ksQD2eZFpokXlW0AbCMFUiACEM+XEjBgnpstLnPwgkjiP5JtbAMgiftJwja2uZ8kJPE/kW3uJ4nnoYl/DdvcTxIvXAACi/8KtvnXksR/BpNA4/kLRADifrb5l0jiMiVgwLyobPNsAhdeEEn8V7LN/STx3GzzIlECBsyLShIvKlvg4F9DEgAoAQPm+QsAcPB8KQGA5H62eTaBC89fABOoAeJ/OttI4n4y2EYSzwfBfyJJXAWSAJCExP86kogIIoIHss0DSeJ/Mklc9b+fJK666v8DSTy3iOAFoPIfSBKSsA2AJK66QhIAkgCB+TeRhG3+K0nigWxjG0kASEIS/5vYRhL/HpKwDYBtJPE/hSRs86KSxP8HtvmfyjYvjG3+t5LEfxbb/H8hCUlIwja2eQCC/wSSkMR/Nkn8byEJSYD430wSAJK4nyT+t5DEVf+1JK76H04S/xoSV/0Xk8Rzk8QDUPlfThIvKtsASOL5kcSLTOIFsc0DSeI/kiRA/FexzQNJwjaS+N9IEv+RJPE/kSReENsASOI/n5DE8ycwz0ES/1kkAWAbSYAA8T+BJABsI4nnJokXmcR/Nkn8TyAJANtIAgSI50+AQALE/zS2AbANgCQAJHE/2zyQJGwjicr/I5L4ryCJ/+skcRVI4n8jSfx/Jon/qSRx1b+eJP63kwSAJP41JAFQ+W8lQID51xNXGBD/6wgwz0vmBRPPZkD81xDPZq4wIK76l4hnMf8PGTAgrjDPJgAQYK76D2NeVJKwzb+OAIEMFv865jmJfzvx/AlksHheBgGI/3oCzBUGBAgwDySJB7LNi4jKfznzLBYQoORfRzyb+O8h/m3EFQbE8zJXiOcknoMA81/EgHg2g8y/icX/XAGY/1jiCgHi/x8BBsSzGRAgAMCAuOo/iAwAiH+JDSBedOJZzL+ezBXiCvFvJ14g8wKYKwIw/3XEs5nnJOwEQBL3s82/EpX/dgIX/nUMMv+tXPhXUwIAAovnywEYZEA8BwsQ/z3MFQYZMP824n8sB/9xDDIAOPh/zQEASkCAeDaBxVX/gRwAoAQEDv5DKQEA8a/m4DIlIHDwr+bgBVJyhXiBHCDzLA7+Syh5NnE/29zPNv8OVP5XElj8r+PgRSOw+B9JBgwYMP96wf8PAourHsDBVf+FHPyncPDv5uA/hYMXiQWI/1IWCMDcz04AbAMgiX8HKv/txL+N+e8l/vXMv564wlz1n038xzJXXfXfT/zHMv+3iP865vmRxH8AKv/tzP9O5r+GAHPVfwVz1VX/95irXhjzX0OAeCBJ3M82kvh3ILjqqhdKQHDVVVddddV/Hkn8O1G56j9JcIUB868nQEDyHy8AAAPmeQkwVxgwACh5TgkIEM/JgPiPEUBy1f9HASTPFgCAAfPvJ3AAAQAYMFdd9Z8jgQQMGBAgwIC5QoD4N6Jy1X+S5ApzmQwWLxoB5j9PAgAGABkALECAef4EGBAgnk08mwHxgpnnTzx/5qr/KOY/h/jPkQCAQQYLMFcYZP7dZHACAgxKsHg2cdVV/zEECBAAIECAAPMfgMpV/wkM4pkMGADEi8jgAMx/PIN4JgPmWQRgcPB8WYAAA4AEAARgnpN5vmSePwMCi+dkrvp3kgHzbAbEfxiL/zQyYMCg5NkMmH+fBAJkwFxhEA9gcHDVVf9+AgskQFwRgHlO5t+IylX/8QRgIHlO5l8mQIAB8R9OAAaS50+AAfGCCQBceDaBEhBgXrDkBRNI4OCq/yBKns2AucL8xwn+8xgwYKDxH0uAgcZzMiBAXHXVfxwDAheekwBAybOZfwOCq/6TJWBedOa/TgLm2cy/i4N/H3PVfzAHz2auelGZq676L+Xg34ngqv94FmDA/I9jAQbMCyb+TZT82xkwzyauuuq/TvJ8WVx11X+84F+W/CsRXPWfRID5n0mAef7EVf/HWPzvJf7zGRDPyyAeQFz1v4UA8WwCxP8MAsyzCQAQAGDAgPhXonLVfxIDAsz/PAYEmOdlQPz7mKv+B5H538v85xPPnwADAgDMVf9bGAjAXCGuMP/9zHMyACAwIAPi+RIIcT/bPADBVf/xZECA+B9HBgSIF8z8+4h/PQHi2cxVV1111b9d8mwJJP/HEVz1nywA8aIT/3UCEM8m/l0c/PuIq/6DKXk28X9T8K8nQLxgwbOZF05cddX/AFSu+o9nQAIKYMAAgPhvZ0ACCmDAPJsAAPFvJ64Q/3oCi6v+AzlABgwIEGBAXGGuMP87BVcE/3bm2QQYSECAQAYMFgjAPIsDMFf9TyEgQcmzBWAuswDxfxSVq/4TCMwDCGSweNEIABBg/mMJzAMIZACwAPHvYgECzL+OeP4EmKv+HSxAgAEA8SziAcwLIokXxOa/mAHxHCz+9QRKwIAB8ZwMGBAAyDwngQwWV/1PkSADBgwISJ5FBgQO/g+ictV/kuAKAwaLfx0BAsx/PAECDBgsnpMA8+8j/mMIMFf9RxDPwwIlIEBA8twk8T9HAuI5CRD/NuIKA+L5M/8ycdX/FAYMmGczIJ5FCQ7+jyG46j9JAgmYfxsDyX8OAwmY58/8z5Fc9R9NQPCcDCTPj23+5whA/McLQIB40QkQIK76n0JAAAICEFeIKxIQuPA/T4IAChA8P0I8kCQegOCqq656oSTxf4uB5KoHMmDAXHXVfy8DCZjnZpsHss0DUEG8YOaqq/6/ksT9JGGb/69sI4n/fcQLZp5TAgLEVVf91xFgns2AAQPiudnmBaCCueqqq676v8n8ywJIQIC56qr/XgIAzL8SlRdEBgwADq666v8z2/yf5QAlV4gXTPzfYZB5tgASEBAAgAFz1VX/ucyzWCAAAwEEVyQvAqrC3M82V1111RW2+X/DAvFC2eb5E/9jKXnRBc9JgIDkqqv+a4grgucUXJG8EFRI7idxmW1AXCHAgLjqqqv+rxDPZkBgAPF/iwHz/AkQOHhOAgwykFx11X8pCxDPZhDPJMC8AFSei22uMFcIEFddddX/JeZ5if9fzPMnwGBAXHXVfzOBeVFQueqqq6666qqr/rejctVVV1111VVX/W9H5aqrrrrqqquu+t+OylVXXXXVVVdd9b8dlauuuuqqq6666n87Kv8nGWQg+U/jylVXXfWfzMF/LoMmrvofRAkAJP82AldeOPO/jhLz/GUmAJWrrrrqqquuuup/OypXXXXVVVddddX/dlSuuuqqq6666qr/7ahcddVVV/2fZa666v8Jgquuuuqq/7PEVVf9P0HwQgkAMM+fuOqqq676/8M8B3PVfzjxbydAIPOfw4D57yH+BQQvlABABsyzyACA+b9NXHXVVf/fCRAgnk1cIa76D2aBxb+NuMz855BB5r+FBYDM85AEQOWFSgAgQAYMACQowALE/03BFeKqq676/0qAwAEYJJ7FwVX/WQQE/3biP5WS58vBfyYhJBDPZgAbISovkgQECABIAJDAhSvEFeb/DoHFVVdd9f9JAgEIEDgAgAJOrvov4uB/ruT5EyD+0wgwz0EAErapvMgMmGczIP5vCgAwV1111f9r4gpxhQBz1VX/U9jmmaj8mwgQIJ7N/J9iAeKqq676/0Y8mwEB5gpz1VX/E0mi8m8iIADxf5e46qqr/j8Sz0EJAA6elwAByVVX/aczLwyVF8hcIZ7NgIEAzGUyOPgfRQbMv12CAAQWV1111f8XBgIQl1mAuOp/EgECkheNAPOvFwBA8j+GwIAADLZ5ACovkLhCPCcBwbOJ/3EsEP8OAgQWV/1bmedPXHXVfy3xvMwLZgBAIIO56n8UAwYMAjBYXCH+a4j/VuYySdjmmag8F0k8m7B5JgEJABYAIP5nEmBAPJsA83xZIPMsFiCu+jeQucI8XxZXXfVfRzx/AgyY5ySuMGBAIF4wc9V/OYMADJjLZEAAYPGczL+NeR4WiBdC/GeyAQyADWAegMoLJECAwQEAFP7nE2Bw8LzEC2TxvASYq/41DBgwz19w1VX/ZRy8QDJgIHnBDJjnL0CAueq/kgwAJM/JgEACB/9+5nkJDCD+O9gGjHm+qPxLHPzvYq76b6Lkqqv+17BAXPW/UvL8mf+rbIPMC0HwL1CY//uCq/4jmauu+p9NgHi25Kr/C8yzBf+XSALEC0HwAhkw/z+Y58/89xP/FSQhiauu+v/BPJsBAHPV/xbiX2b+bzESLwyV58M2AGAgAPF/m/mfS4B5XgLMv5ckACRxP9tcddX/fQbMVf8bCTDPSzyb+T9FBkAS97PNAxA8F9tc9T9J8p/JNgC2sc1/DHHVVf/zGQAQV131fwDBVf/v2QYC29jmRSOeh4OrrvpPpwSZ/1gBiKuu+t/CNs+FyjPZ5qr/ScyzyDyLBQgw/5HsxmUyYJ7FApnn4ADM8yeuEFf9P6Hkv455FhksQPzbCSiAAQMA4kVmrrrqv5AAI0AStnkAKlf9zyJzhbnCPAcBBhD/OQyYZ5F5TgIMiOfLAgSYq/6/MP91zBUGAmQwgPjXE5gHEMhg8aITIMBcddV/NglAyDw/VB7ANgCSuOq/i7nCgHleBgUYQPyHUgIGzAslwOKFE1f9f2H+axgwVwhIIECA+TcSIMCAweJfR4AAc9VV/5Vs81wInsk2AJJ4NnHVfwUBwWUOXrjgMvEfzwEIEC+YwOKqq/7rCQggAPEfw0AC5t/GQHLVfyUDyfNn/s9yACBzmSSeC5VnksRV/10MmBeNAXHVVVcBJFC46qqroPJMkgCwzVVXXXXVVVf99xL/egLE/1NU20jiqv8txGUWV111VXDV/1Xm+RMgwIB5TuL/MaokXjBx1X8DCwRgIAADAAIAB1dd9f9H8JwSAAj+2ym5zMFV/9UEiCuSKwQWz0EGi/8HqDwXSTyQzVX/5QQGFACAeBYHV131/0Pw/AXP4uC/hZLnoOQFcnDVv4GS58sCBEqeLbgKKv8CSdhc9Z9OPJsBgQHxbBYAIADAXHXV/10GBAgsLpN5Fov/PgIMGDAgnpe46t/CIIDk+VKABQ7AIJ6LAAABBvP/BZV/gW1AXPWfzTwvgXk+zFVX/d9nQDwHi/8RLJB5NvO8xFX/BjIvOoF5AQwAiP8nqLwQNlddddVVV1111f98VJ6LbZ6TuOqqq6666qqr/kejctVVV1111VVX/W9H8FwkcdVVV1111VVX/a9C5aqrrrrqqquu+t+OynOxzbMZEP/7GGQg+U/jyn8tcYVBCSQvkCv/Zg6uuuqqF4GDq/4TOACA4PlSghJInj+BC/8PUbnqqquuuuqqq/63o3LVVVddddVVV/1vR3DVVVddddVVV/2vI4kHILjqqquuuuqqq/5XkgSAbSpXXXXVVVddddX/dgQvlPjfSTwn87+LeDYBAgAMmCvEVVf932Seg7nqqudinj8BApn/WwwYzAtD5blIwjb/+wkQYP7byABgAIEMFv8yA4AMFmDAIABz1VX/94hnMwAgAEBcddXzEs9LXGb+FzOIKyzAIPMioPJ8SALAFv9rWSAB4r+FkmcRgIEEBViAeMEMMmCQeU7JVVf93yJA4AAMEs/i4Kqrnpd44cT/TgYZSC5T8GwJAIgXgMoLIQEIm/+dHPy3kHm25AoBCQASOAABAgQYMAAoAQMJBFdd9X9PAgEIEDi4ooCTq656gRz83yLAXCYDBgCSfyWC/xcEiP96ybOZK8zzMs/LvGAGzFVX/d8gAEAAgLjqqv+fDBgwLyrbPBOVf4FtQPzvZv5LGRDPhwAB4tnM8xIgXjBx1VX/u4lnMyDAAIC56qr/n8S/lSQq/+cEYMD89xFgQIB5NgEBCBAPJIn72QIFkDyv4AoD5qqr/ncSz0HJZQ6elwAByVVX/d9jnpMAAcm/EpUXSIDA4n+P4F9HgIDkP4d5XubZxPNQIoFtnr/kqqv+7xCXOXjBDJirrvo/TQkYMACQQPBABlAiC5vLbCMJgMoLZC6TweJ/FvH8GQAwAGBeMAHmfx4BBgQIMFdd9T+b+NcTzyauuur/PQcoebbC8zIgQEhgG0k8E5XnwzaSAAOAeAAD4r+XAYHFczLPouSFMzgA859JEs9LgAABYBvbXGYA8Sziqqv+hxP/egLzTOKqq64CHIBB5gWxDRgAYx6AygtgG0mAeU7mfwwZHDwvAwDmBRNgQPzXEs9NErZ5TuIyc9VV/7M5APOvI6666qrnR2AB5jnI3M+AbZ4LlRfKAIB5Tua/n4HghTMvmPjPZBuJ/wDiqqv+5xNXXXXVfyTxnMwDScI2D0DwXGzzbOJ5Jf/9DJhnE1ddddVVV131f0MAwb8SwQsgif/ZxP9sAgyY50+8aMRVV1111VX/nxgw/0pUnoskrjAg/mcSz8n8TyMZADsBIQX/NgLM8xJgrrrqqquu+r/G/BtQeaHM8wqu+hfIgAABBsA2z8HmRZNcddVVV1111b+AygslwPzvJcD89wruZ5tncQLifpK46qr/XgLMVVe9YAYBFlf9j0PlBRJXCBDPZkD8ywyY/x4CDAgQ/+UMSEABDJhnEyCQwFwmiedlnkXmWSxAgLnqqhedQebZBJhncQDmqqsuU/IvE1f995KEbZ6JygslALB4NvEiEYAAA+a/jgCDAzAvnAAB5j+WwDyAQEYSWIAAQDwvmSvMFeY5CDCAuOqqf5HMFQbMs5lnE8hgcdVVV5gXzKAACxBgkMHiqv96kshMACovkACBxb+JARkQICD5ryGuMCBeOAECzH88AQIMGCyekwDzvMwVBszzMijAAOKqq14gGTBXGDD/MnHVVVeYF8xcIcBc9d9DErZ5JoIXyIBRmBedgOAKcYWB5D+WAfP8JWBeNAaS/xwGEjDPn3k2AcFlDl644DLxP0AAwVX/nYQQz80kWIiCJF44AwIClKAEwOKq/7cEBC8agcVV//Vs8wBU/gW2AfGiMWD+a4j/OwyYF40BcdVVVxjzvERgAxgwz8tcIZ6Dg/vJPJMAc9VVzyau+p/BNs9E5bnY5tnE/0wCxH8N8a9n/vcR/3rmqv/BJGyukJEAAxgwIJ7NgAEB5tkECAAwV10FAour/vvZBkAStgleKHPVv5b5zyUus/jvZ8Bc9T+HJABsc0XyQMYYAAFCCqQAxBUCxLMZMFdd9RxkrkjAgLnqv5ckKv+ZLBCAgeA/nIPnoAQH/7HMfzkLBGAgAAMAAgAH/yGUPIuDfzUlz2IB4qr/GQTYCYCdYGPM/RQFEM7geRkwlpEDMFf9DyUD5jk4+M9lnpNBBgwACCyu+s9lm+dC5T+VAIDgfyeDzL+OwOLfR2BAAQCIZ3Hw76bk2QwYxL+PDBgAEFhc9R8p+JeIBJuQQcZpjCETYwRIQlGwAxuwQCAEMpKwBBghTAKBzFX/oxhkni8lADj4T6Xk2cwVAgwyWIC46j+SAAMgCds8AJXnIgnb/NuJZzNYIMDiP45BPIAAg8V/HIMSMP86AgQIEC868WwGBAbEs1kAgAAA869nrjBXmCuSfzsBAAIAc9V/uESAMVcEVgAgG5wIAyJbo+WIWqPUQALb5GSmFAoTpVKiIBkQABBYBQyEMQkSbokUYK76H0OAAQPm2cQVAgyI/3jmeZkrDAgQIK76jyMEMiBkLjPPgcpzsc2zGRD/OuZ5WPzHEpgHMAAg/n0EmMtkwPzrGWQgwOJFZ56XwDwf5t9OgAHzH8cAgAAAcdV/tMQYBCBQI90IBULUkqyPDikB11xzigc9+CYedOO1HDtxnG5WmcaR1XLi7Nld7rr3Pu647U4unLtIqKObb9ASGoY2oghaFlDBTkIJJBBc9T+FuKIBwbOZKwQCzH8CAQDm+UugAALMVf8xbCEZmReEylVXXfU/nkLYBkyEcE50EiXEsFyybke85Es9grd92zfj5V/hZbj2muNszjocAYJAyGY1NY5WA/fcfR9/8Wd/x8/97K/x13/9JIhN5ottyqwxtsSTUHQERmqQjauuuup/NHTzi721eQDbPKcAB/8/CDCXKYHk3y7Awf9ISiD5jxcA4OCq/1iNFRKUCEhTFERW1usjXvKlHsy7v/vb8qZv8nr0M2E3pjZQUjSMJWTjTByi1I6iSpFYDSM///O/w/d8z8/wD//wDPp+jmolaQzTBBZFHchIjav+pxCoARMQPK8ABBb/JkquSP71DBRwAcxV/3EUiWzuZ5sHQDe/2FubB7DNcwpw8P+DAHOZEkj+7QIc/I+kBJL/eAEADq76j6UyYkApagRtOOKhD76Ot3nrN+Et3vL1uObaE+CktQRACGRSxkA4CYmGAaEWtJyYzWa0FPfcu8vP/vyv8ZM/9uvccfd9TM3Ubk5LA6AQ2Fz1P4VADZiA4HkFILD4N1FyRfKvZ6CAC2Cu+o+jSGRzP9s8ALr5xd7aPIBtnlOAg/8fBJjLlEDybxfg4H8kJZD8xwsAcHDVfyzVBGBcrbnmzA5v+oavxtu+1evwiEc8iIgCgogKFjaYRIAjsRqykcEKjCiugADRsmElY0487Sl389M/86v88i/+Lvee3afvFzhMpoHCVf9TCNSACQieVwACi38TJVck/3oGCrgA5qr/OIpENvezzQOgm1/src0D2OY5BTj4/0GAuUwJJP92AQ7+R1ICyX+8AAAHV/372EYSAJKYpkbLQ17ztV+O936vt+PlXvIxbHQVMolSQJAJERUzgkaUc0wDTUhGCUkHCmxTS9CmAQWMmSBhkjYFf/XXT+R7vucn+e3f/lOsOV03J9246n8KgRowAcHzCkBg8W+i5IrkX89AARfAXPUfR5HI5n62eQB002PfyrxQAQ7+fxBgLlMCyQvkyv9YmvjPE2AB4n87SdxPErZ5QWzz76LkWVQgjRChip1MXlGKsEFFDMOKWd/DKFb7A9c/pOfDPuh9ebu3eWNmFYZhTTebkZlI4rlJIsVlYbDNiyJUmaaJ6Aqr1cCP/8Qv8XVf/73ce+8ltraPEVQmJxKkhV0Bg4KIwJ5QJDmZUivNI+EAxP0sI4ur/j0EasAEBM8rAIHFVf93iAaYFwDd9Ni3Mi9UgIP/HwSYy5RA8gK58j+WJv7zBFiA+N9OEi8q2/y7KLmfsxABdiICBArTciAUIBMUxlXjxutP8UZv9Gq87we+PadObBFOcmqUCBLAAiXPTRIJGAibf4kkAOREEYzTBCXoSsett97H933fT/CLv/QHXLp0RDpQgeYRJGBGJpdFMZB0fc+4HkEgCxBX/UcSqAETEDyvAAQWV/3fIRpgXgB002PfyrxQAQ7+fxBgLlMCyQvkyv9YmvjPE2AB4n87SbyobPPvIgMGQHTYDTMBQYnK2CZqrbgZtyUnjs15ozd8Td70zV6PF3/JhzPrG05TKeAAwALbSDxfSQAQBpTcTxKSsM3zMIjAQHpCABTW65E//bPH8RM/+Uv8/u//OZcOjpjNFyQCBa1BKQXTUIANZIBAFlf9RxOoARMQPK8ABBZX/d8hGmBeAHTTY9/KvFABDv5/EGAuUwLJC+TK/1ia+M8TYAHifztJ3E8StnlBbPPvZwBsEcVAAwIo2KK1kYJ5gzd4Zd7tXd6EF3/sg5lt9kgdTGtq6RBBNpM2CmMZWTw321gFgDAgAwZAEpK4n23uZwlRyGZKiGkaKVGQjIo4f2GfP/3zv+c7vuOH+Ju/fQpFm9AnELiBJCyQCpkgzFX/GQRqwAQEzysAgcVV/3eIBpgXAN302LcyL1SAg/8fBJjLlEDyArnyP5Ym/vMEWID4304S95OEbV4Q2/xHsE3tCtO0JnOilEKJ4NKlPR796IfwER/xnrzB674yXQc5QYnAalQKrSWSAIgAlGQaKXhutrEKAGGDzAsiiftNXtF1G4zjRI0AJ7aQg0BMThpmd3/Jj/zwz/K93/nj3Lt7nu2dE3gMspmoHVYBAmxMctV/NIEaMAHB8wpAYHHV/x0ikQyAbZ4Luumxb2VeqAAH/z8IMJcpgeQFcuV/LE385wmwAPG/nSTuJwnbvDC2+Q+hJMIokmlas7nR8xZv/nq8+7u9PTc/6AzDuKKvczpVPBlpBIQCMESITGMbSbwgKS4L8zxsI4n7SQIgZFqaEoXWRhQgVdyEDJTCehogTK0z/u5vHs+3fdcP8bu//SeMazObbTFNJhWgighMYsxV/5EEasAEBM8rAIHFVf93hBIw97PNA6CbHvtW5gUSIHDw/4MAAwYZSF4gV/7H0sR/LAPiigALEP/bSeJfwzbPSxgjAQhsnpskMhMpCAVJ0tqSnWM9r/wqL8W7vPPb8HIv+xJ0JWktiQjalBSZIlAKa8ICAU4QQFRsCBIMjgBDkgQwARUhgwFJpBNCgMEgrpCEgMwgBLaJIjInQh2ygWQyUIJhHABRS+VgPfKnf/zX/OSP/SJ/+ReP4+BwBCq162lpEjAACRgIwDwPATYgrnpBBBgQqAENEABgQFwRYAHiqv8rTMggg7nMNg9AOXbNYz6bB5DEswkQIP7HkkEA4jIZEP92Bpl/WfAvkkE8k/gXySCeSbxwBsTzpeTfToAA8ZwECAhA/F8kiRfENs9fECHSSRqiFLCJEJkgBc5GKYUSQU4jy+UeL/VSj+R93+ftefd3fxse8bCbwROZSZHApgBhIQsBgbGECQIQwiSpBEAESpE2WYIWIgtUBzIkokRgRAtAYhJgUSUEyAYJYSSDjRAyCIOMQ1gmVJAEaUpNHvbQB/Hyr/hS3HjzDVy8sMszbr0duVBLT5KkGyHhNApAiTESgACQAMRVL4x4FvF8CBAgILjq/xAZxGXi+UIPerG3cdpgI4kHMsIADv5HUvK8EgiwAPFvouRf5OCFUvJvJ7AAAeZ5KHnhkn+9BAIQIF4gB//bScI2/xJJvDC2iQimNhKlIBUiCm0cyWyIIFTwlMznlaOjC5w+tcV7vdfb8DZv82acPLWJIpimxmzWMU4j4oowzyEVGBCmuAENK8kIJoK+FWoL1lVkJq2ANRFHI4vosY0t3BVWXbAO0yfsTMFUGkfRmBn6JgRIYIwFSgHCiBSkuCwMksgmrAaakCoXzh/x8z/3W3znt/0Id999yOLYHCkYR3CY1EQUM40jXe1xFjJNKZVsiWTMVS8SJc+Xg6v+j1ECBswD2eaZ0INe7G1sG9tI4oEsAcIp/seRAQMACQAEMAEBCFwAAAEA5r+EDJgrkisEmBdNAQsIIHkeSsCA+Y+TQAACByD+r5IEgG1eGEm8MLbBRgVskQ4w1FrBE9kmCj1VHeQ+r/Qqj+KjP+79eenHPozlaoltiEqJytQGuq4jM3l+xggEREKxQRNWkjZkYREdZRRDZ9ITuNEJPE5kEROio5AZtCKkApjZKnGYcVFRa4gglViAQVxhCRDPTYBiwhY2ZIps0Pc9T33KM/jGb/x+fvlX/ghrg1ILU65pMgREVHIyIggKmY2IwCTPzVx11f9zSsCAAbDNc0EPerG3sW1sI4kHsgQIp/gfRwYMJM8pAQEBLgCAAADzX0IGDCQvGgPmigACLCAA8xyUXGHA/McxICDAAQTPZsD8XyEJ2/xLJPFAtgGQBIBtQkHapJOIjkxTi8CJstFV84iH38C7vPNb8fpv8Cpsbna4mRKBbaJ0tNaQABpCWDyPFiAHSgECDEoqojQ4yjVZxcZqzXT2LIe33s7e429jvLTHeLQERJ0tWFx/Hcce+RD6W65hdvI4w7wjVCkEiUhBE6SgGOQEwILguSUAZiCiI1sBB2ljT3RdYb0c+d0/+Eu+7/t+kr/7uyczTIFLJelwmhJBtoYQpYppGpGC52auesHEs5mr/o9SAgbM/WzzAOhBL/Y2to1tACRxP0vYgIP/eQwykDwnAwICHPz3MMhA8qIzVwgQOADxPJSAAfOfo4AFiGcz/1dI4n62eWEk8cLYRoiWSa0V24QC54psAw9/2M281Vu+Hm/6Jq/O9dedRAAUpELmRDoJFSSR2YgibPP8yCAHVjCFsCCyoWyICYcYDvc5/7t/xoVf+QP0t0+l3HmBOk3QGkqQZqzmc9p1p+ClHsqJN3gFzrzWyzLfOUZxAGIslUnQbLo01WDAYYLnxwhhDAhsiEJrJghwgy65eGGP3/i1P+XHf/JX+dvHPwW8IEpFCDCZid2QBIgHMldddRVKwIB5INs8E3rQi72NbWMbAEnczxI24OB/JCVgwDynAAQW/22UgAHzrydA4OB5KIHkP0cAAosXToCA5H8bSTw320jCNs9NEgC2eW62sY0Cai1M48S0XrK12fMWb/X6vNM7viEPf+iDmfeB3bCBKCgFSqTEKaQKNsYg8/zU0UiFVoKhQmIiRzonXRvY/+un8IQf/gX2//jvuPa+AzYvLdmcRkzDs4Kb6cZCuuOodOxvbXLx2g0WL/0wHvoOr8/xV3sJpnlHlgWTIBO6ZvoEwmQkVwT3M2BEITANMBhCIjOJKGQGjUaUYBhGbr/zPD/5M7/K93/Pz3J0tGI2WxClY5wmJCGJBzJXvVAyYEBg8ZwECEiu+j9ACRgwD2QbANvoQS/2NgbITO4nCQBL2ICD/3FkoAHJFQIEAAgQlzn4b6EEEjAgIIDkRRNgAeJ5KLki+Y8nQFzm4H+XAJL72UYSz00SL0hmEhEA2AACQBJpUwLamCChEMRIJpTokM2w3uPFH3MTn/kZH8nLv/xLsB4H3BoYSgkiwEyUhFRgKiaQuUxOpCDdIExiCgGIWROjDAhTUGvEsCTXl7j1Z3+Tw6/6OfLOc5wulY31GntgnJvlZuVwA8jG5jLZPCx060pMc/Y2FrShcdfpZOO9X5fHvudbMbv2WkYqQ9ehWtlYJ2MPQoBpNuoKY5quFDxMOCC4IjFIWEkglNBStDQRQYSoNXj8k2/nCz7v6/iTP3o8XbcFxaAJk2QTkpCEDRCkRSgBMM9JErb5b6UEB//jyOAABCTPKYDkf58AAJIXjQDzv54SMGCeW2YCoAe92NvYNra5nyQALGEDDv7HkQEDCRgQEDwPB/8tlEACBgQEkLxoAixAPA8lVyT/sYLn4OB/LSVYgHgOAiGek7mfAcxzMUaERHpCEkUdLQ1OpA7FyI03neBt3ub1efd3eQu2tnraOABBIbCTzCTCRAgbQEABCwCRZEDaVAvVyrQe6EshAUUytDVdKfSTGI+O2P/rv+fWH/wFLv3h33HT3UdsYDSN1GZaDaYQU18YK0QmXTOlBW6mOhkstjVjORd3Lky82EO4+Z3fis3XfXnmx07QZpWwoTVyVlEKJNJJMWDjWkgnQkgCAzaQABhhCyc4RDpJkogOe+Knfvo3+JEf+kWe8uT7wJV0I9WIKGQzxqgAMrSClVwhwPyPIYPF81CCg/8eBhkc/J8lAwYLEM+fAPO/nhIwYJ5bZgKgWx771jaAzbMIQBgBgIP/mQxKrhAgnsXiP5WSFy55TgLMiybAAsTzkAHzH09cZgDxv5IMGDAgACQBYBtJPDfb3E8C20gChG3SJhQ4TcpEFGQhTE5rrrvmFK//Bq/KW7316/CIR92M3OhqhxsIEQjTyEwkAcYhZBCBLMCkTMqUhJqFsS/k2AiBZSYlbiMbmKMn38a5X/gDzv3Ur7Nxx3l2lgNWY+hBmcymggbTjwIVsAgnUjJVMRVodWKYF4RYjKI/NBe64MJ1J5m95kvxoDd9Leav+hLEiW0cYnRSo4M0NSEkJk9kgAQQIEgLGQIjQ1hkcplK0GySBCdd19EaPP3pd/KLv/C7/OIv/C63PeNeVHpKCbI1XCANIKTAPFMInIDB/A9lkHmBHPynkgEDAgDMs1hcIf73MQDIgHk2gQWI/5OUgAHz3DITAN302LcyL5AAgYP/ucyzif8yarxw5t8uwALE86UEBOY/kPhfTwkYMCAAJHGFAfFAtnlOBkASEKSNJK4ojK3RzXpWRwdszM0bvcGr8z7v+hY84hEPYTYTJhEFqaM1E2HAgAGQRMtECmQQwhiHSUFihFhMQZuSYVbogTGSMq2JoyXnfuuPueeHf5n466ewuG+XLXU0J80QDgwEUBDYQEEpggQ1WjFDCaRKP01kB2MzPR00UUKc3wiWN5yie+2X55Hv+BbUl3kY+9HYdKWjsB4npgIEyEkVWCIRKUgbSRRDl4CFDQqRJBaQpkTHmBNSsh4mnv60O/nRH/lFfv7nfptLuwdsbZ2gWSTCCDAABCBAYBvS/I+kBADM8+UAxH8aJWCezQBA8CwO/tdRAgDJcxIAIHDwf44SMGCeW2YCoJse+1bmBRIgcHDVc9HEf54ACxBX/SsoAQPmfpJ4fmzzvAJJ2MY2kiilkGlMIDUu7V3gxV/s4XzYh70Xr/daL89GSQyUCABsY0NEkIAkADITRZAWYS5LGWTMFQ6hFBsuTKsliZnc6AX19rP86bf+MJd+4w85c7hk52hJP4kxBE2UVijZ0QLSE6WNZEnsgiQkgybARAbRKmOdoAs0JmMNakJtCTJ7Wwvu2dyknLyOB73Hm3HT27wG07EZg8W4tWDKZGuEWUK6IQmpkCHSpgUkSSEoAmyESCcWFAWQGDOlwCKqGIeBP/uTf+Brv+Y7+eM//Hs2t85Q+gpq2CYFkiAEgG1AYPE/jhIASJ4vF0D8p1ACBszzF1zm4H8dJZC8YAIX/s9RAgbMc8tMAHTTY9/KvEACBA7+5xJXmP9SmvjPE2AB4qp/BSVgwNxPEs+PbZ6bqQTCNrYpEdiAhKJx/Hjlrd/ydXj/9383ju9sMIwDHaKUIKdEEnZCCbABIQGYTECBESlIGgiECAc1wYgxxFoDfZiNvSV553nO/dqfc+6bfoG85zzbndF0QM9Ec5CqyNA1SBsEWBBCMjZXRIISCGRIN1xMDkntFrSAUDKzWGsih4Zji35ccOfCzN7oJXnQu78xs1d4DMvtDaKbEQmbo5hkAlEtABrJFDBhWhFVUAwFkTYIJNHahAJaCggsIxp9VI6WyU/95K/w3d/zY9xz7y5WIVMApMASIABAYPE/ipJnS54vF0D8p1ACBszzEiAuc/C/jhJInj8DAS5AAMn/GUrAgHlumQlA2Tnz6M/mBRIgQPzPFfy3UPL8mSvEv50AAeKqfwUBmAeSxPMSYGwjiSsELigAN0oEcjAOA9ecOc4bveGr8HEf8768/du8IV1nnBMlKi0bJgETCoJCQxhRAJOAAEBBM1gTSCRQMF1LAIqFMSWSev4C9/7Wn3L7N/0Uqx/4LU7evcvpqTEfl2Q/saqNLioxQUlhJxlGMkIkEAgM2BiTAhC2QUYpenVkBnUSdQJjpkh6wcxiw2JrMstn3Mm9f/9E1ud22b7+DPPtbfrScRRm1YkmgwILMIDJKgAkgCQMAhDPVFAUCIMmrgjspFR4mZd5DK/0yi9D7Qr33nOWvb1DIkwUY4MJpCAU2CAJGyQB4r+VzLOZ5y8A8Z9C5gUTIK4Q/+vIgHnBBAQgwLxgAsT/GjIviG0Ays6ZR382L5AAAeKq56Lk+RMg/n0ECBBX/SvI/EtsACEBAjAgpCBtnEmUQuaIveS1X/Pl+KiPeA/e8e1fj5tvuoZGQwQACDobJIhACGEcxjICxhqEg5KiEGSIDOgTksbCZuZk9MTUme7wkPUf/i1P/8Yf48L3/hqb/3AbmweH9GVi7EbWs8bYCavgScQEkWAABSAMyGAMAEosIwAMgCRQIIlIo9YoKYaZccDUmak2pphQNjbXpruw5NI/PJWLf/NEZNNff4qyvWCdE6tqIgQSA0lXRZmSigAjQAAIJGRAYAwSkpBAAgIsIcPJEzu8/Mu/BI998UewXi15+tNuo01BlILVyExK6QFjgyQAJAHGAgTiv5jMs5nnLwDxn0LmBRMgrhD/6yh54QQEIMC8YAEIMP8ryLwgtgHQTY99K/MCCRA4uOq5aOI/T4AFiKv+FZSAAfOCCTsBSIyAUAAweU1XNlgvVzz4Qad5v/d9a978TV+HxaKnqmAnUYLMRAoAaoMxIBUIEzYyWMIIYYpNA9JJKYVViq4m9shsnXhK6rww3nEvT//eX2T/Z/6Aa558nsXUWPUT46ZJGtjIYAOTqJMoCbaxggRCQkAgEgMAiQXIPDdJRAIJgcgiWjWtQgpKiq6JmEDNdFm4OIM7b9xh9rovyyPe6U049QovzZLE2ZhqMJZg3oKSorMxkIKmQILiwGoAGLB4DgZs04doOZFprMLyaOB3f/cv+YZv+AGe+OSnM9uYE+oZJxNRkSDdkMAGFADI/PdQAgDJ8+UCiP8USsCAef6Cyxz8r6MGmBdM4ML/OUrAgHlumQlA2Tnz6M/mBRIgQFz1XJQ8fwLEv48AAeKqfwWZf5mRoNZKiQIOACTR1ULmind+5zfhcz/vo3j1V3tp7IFZVLJN1Ci4JUGFBCysAAQACGEEBCYsjABRVEiJqQQLKuk1s9WSGoXleuD8L/0BT/m0b+bi7/wFJ89fYnNc0lUzKZmAsSRditlYmK2CbhKkcIBLYBkJQAjAgMA2yFhC4jJJhAQSAIQgQIJ+gm6A2Up0k5BgmMG6N1Mb6NzYyuDkAOMTbuPir/8p46Ujth98DWxUOictYKoVE0gBhiAAsAAl4n4CAhAgEEiFEoU2jWATEoGIqLz4iz+U132DV6QrweP+7mmMQ9DVGXbSWqPrKrYBiNJBJs+PZRAI8Z9GBgDM8xeAeF4GAYh/M5kXTlwh/vuIfxMBCDDPS4AA8e8j/seReUFsA6CbX+ytjcGY5xUA4OB/FgEGDEquEFg8m/hPpeSFS56TAPOiCbAAcdW/ghIwYJ6XsI0EJcQ0NUrtwInbxNbmnEe/2EN59/d4a17z1V+GGkBCVypuSQRkmkxTSsXmsikSWcjCJBJYjcSkRFElLdJGBAHUtqZ5ifb2WP3pU3jiz/8+/MpfcNO9+7QNWGlARXRT0A3QpVhWU1LUFJoSy7QishokSGMAGyGESJL7SQIMGAEgjEFCGFkIqE3UFpQGKRi65GiWuJpZC7oGs7WYmhlqQKncs9Xjl7iZm97p9dl6vZeDa8+QMWPsekqK2kwHSMZqJI2gA4QR5goBwjSMLIrAJFKAg8wJJKRgbMlf/MXf873f93P8yZ/8LcvlitJ1pIOWRqqkIWSezSBjwIAAWYD4TyED5t/MAsS/iRIwYJ4/AeK/hgAA8ywO/s1kAMAAgHm2AAOIF84gAwACzLM4+DdT8p/LgHlumQmAbnnsWxvANveTBIAlbMDB/zwGGUjAQADiOQks/nOYF0oJGDAgIIDkRRNgAeKqfwUlYMBYgAEECAAQwoQgJKZxTS2Nl3yJR/C2b/2mvPbrvwonT2wyTQPFBVEAgxIBtggFtjEGwDIgEjEJCKieKAkGWjPMOqapURAdUI4OOHzyrdz5i7/L0a/8GZtPvJc6jizSyCOOwFHwBBKYiZqVFDQBmDAoRMqAEWAAzPMj8RxsA2CbghACg20KgSwEWCYDTFIkjJmAqoqbkYJicRjm4OaTtNd+Sa5789fh9Cu+DMtjGyhFkwmJWUKh0ZTgDhApnskEAMYycgEDSkBgoTDZBBamUbrCpUuH/Mqv/Q4/8ZO/zN/+7RPI7Cl1QRKAAIMMABhjLEBcphRyAAKMZWTxr2dAPA8lWDxfMgBgnpeBAAcgwCCDxYtECRgwIMA8rwDMfxZJ3M82zyZAYPHvY55F5jIHz0uAeRYlYJ4/AQKLfxMlYP7zGDAgHigzAdCDXuxtDJCZ3E8SAJawAQf/48hAAo0rBAgAECAuc/DfQgkkYEBAAMmLJsACxFX/CkrAgEkMBEJIAoQNRYEMw7jk+LGe93mvt+ct3vy1uO7aHUoJ2iRqVCJgyjVShxGBMWCbiCDdQKZrYopgXYJ1QNhstKQODRGUhKkaTyPzlhzdcx/nf+FPuefHfov+1nuYeSDqhFYD/QqSjk6NyRMtCmFRGyDTijEmLIqDRDSZIJEEJAYsYxk5sI0kACQBYBsASdgmDOFABjmxQIABLEJCAgtSoJYIsIQVTCWJ2ZyjZtaLDfaPb3PiTV6NW979Tegfdh17vWilsDEVFs1YSYsKQIorlIQBJyIwgUkiwE5AOBpqQg7SxkBEYQLuuvscP/szv84P/MDPcu78Af18AwRp82zGMpa4nyyUgRxYiWVk8a+mBAf/KmqAeU4JCBAgcAECSJDB4kWiBAwYCCD5rySJB7LNswkQWID4zyfAXKYEDJgrDIhnEyCwAPGvpgaY/1wJCBD3y0wA9KAXexvbBsA2krifJWzAwf9ISiCBBAQIABAgcAAAARgw/2WUQAIJCBAvugALEP+zBQCQ/PcwIWgJmUnXzbABCwVkTiCTNoGIAm0caOMRb/BGr8ynfsqHc8uN1zAOI8KUUgAQIltDEraxQBKJMRAGWaTE2DVmI2Q2HEErQYyw0SopiPUR06Zp05KD3/hLnvJdP8Pqd5/Mg9eV46uJg1ixvwkF062Tosrzkzx/AgRIJpW8IJK4nwDbmCsElCwUB8ZAInOZBQ4BBsxzk8RqkbjB1rpnc92zX+DpZzpWj7iGx7z/W3PiLV8dLxZwmEzzGSjoXTjSRAnYmKBhplrQlBSMxWUpnkVpJAEgCxAALRuTJ+azOXffu8sXffHX8Au/8LuENulmczILiiA9kTTsQi0z8ASAbZ7FICX3M/+JlABA8rwMBLjwogvAgEEJGDD/1WwjiYjANgC2ebYAByDA/NcKYAI1QDyvAAQW/yZKIPmvIgnbZCYAuuWxb22eyTaSuJ8lQDjF/0hKIIEEBAgAECBw8N9GCSSQgADxoguwAPE/WwAAyX+3UoJxmggVpCBIkHAKO5GS2o282Is9nHd5l7fmDV7/lehqgWYKIIyDZ7FNRJCZAFhgQIDMFRaTKvNMiIaGierCctazdmPWRsrqgIOnPJVn/OQvc/HX/4T+vj1uuVDYaEFtyTqSdTWTRDGA+LeQTCp5QSTxQLa5Xxgig7BICZGIZ0uBAJMIgXgOq7kpEyzWwWwSTcHhPNifi72Tm9RXf3Ee9k5vxvaLPxodP85QC0fR2HGBaSKLUZpMo1rB5oUxgMEKACQRhrFNlL5jHBu//3t/zfd9/4/yl3/xNKZpwhJRZmQGCdgNBZAGJQACQIhnM/+JlEDy/BkIcOHfRAkYMP/VJAEgCdsA2ObZAhyAAPNfK4AJ1ADxvAIQWPybKIHkv1pmAqBbHvvW5gWwBAin+B9HBhoAkEDwbAIEDv5byEDjigSCf50ACxD/NuK/lvnvIUDYDYWxhSwiKuEJSbQ2AY2HP+Im3vqt34DXfb1X5oYbTwEJzRQqBQigyRjzLBKJARAGhMxzaFEhG2iib40Ehq6Sw8jwxGew9wu/x7lf/F10653sjI1eYgpwa9TRLAZRJjFG0IoQz5/M82VxmWRSyf0k8aIKg5qIhBSXCSMJAwgwiOfPMgiywNiBS9A1USYDwVHtObrpOhZv+eqceuvXZPNhN+G+pxgk0cJIolqMAovLZC4TAALAGAOJQYEAWYRFeiK6YGyJKJw9d4Hf+q0/4Sd+/Fd4wuNuY2pB6SrNULoZmQ1IYEISmQYLqfBsBsx/CiWQvGABDv5NlIAB819JEpIAsM39bPNsAgIs/usFMIEaIJ5XAAKLF048X0qg8V8tMwHQLY99a/MCWMIGHPyPIwMJmGcTYECAwMF/CxlIwDybAPOiCbAA8W8j/muY/wkkkZmECqGgKLAnxumAa67b4a3e6o14izd7HR704JsoZcI22EQGVR3ORDRaDdwSSQAgkZkQIBtZIJEIkwRCSgpBpsk2ETMY77ibe3/xD7j3l/6Yzb+9lZP3HbAxJaOSYV5Zz2EioZn5IPpRSCIlUubfQjKp5H6SeFEEQIKakUEICyRxPxksXiAZspipg6kTIOoguglmY6PQcX6jsntizvTit3DqrV+dm1//tajHjpEKplkHpcDYyCqKjcxlFpdZQjYABhDIIIMQIJBpnmiZWKKUioHbb7uX3/qNP+XHfvQXeMrT7mSxeYzJkA6cjVIgMwGQApsHMP9plIAB87wECBz8mygBA+a/kiQkAWAb20jCNs8mIMDiv14AE6gB4nkFILB44cTzpQQa/9UyEwDd8ti3Ni+AEQZw8D+SEkiuECAggQAEFv9tlEACAALEsxkwL1iABYj/0ZQ8iwWI/2ySMI37OUEqFAU5TtQOaBN7h7u8+Vu8Lh/wge/EYx77UCKSbA0MtXREBGrQWlJDoGSUcCYhEQmSyExUhA2RQBTGADupQPNEmQQK+vXE7b/x+9zxHT/O1p88gTPLgSqzqrDqCiWDsk5mLQhEApNMK0JhlADi30IyqeR+knhRhLkiDRZhLpOEJGwDIIPF8zV0IJtuglkTajBJODqywHoz0XDIcc3Yd+HezRn7r/lYHva+b83Nr/zyTLMZK6BaEAKElADYxhjLhAOAFARCacJc1jAAKgFAtqQZoopsja5UnnHb3Xzv9/4kP/D9P09qxmJjk7GZ1holOpIEDDISgHDyn0cJABgwVwTPYgHiWWSweJEpAQPiXy/5t5CEJAAyuUwStgED4gqBxX+9ACZQA8TzCkBg8W+iBJJ/WfCvk7wgtrENgG567FuZ5yIJbIwAgYP/kZQ8BwcoAYHFfyslz8EBSp5T8vwFWID4N1Hy30tg8R9NAmSexQYHOKAlXZ2wj3jYw27k/d/33Xj9N3xNZnMxtYmIAoZCANByAiBUadmIMK0EmUlBlIQwYKMQCUSKjMJYTHNSMHU90JfC4eOewu3f9bOc/dnf4cxe48QwIa1Zd7De7GiT6ZemTqKF6CcozUxFTL0woEwC8fzIXGEw5jmEkEwquZ8kXhRhLrONCCC5TAKELLABCPN8jUUUQ0wQDYpEhmgSKsHQjXhYsUMHWTia9VyYwX3XbnPNm70mD3rXt2D+0JupYzJuzlgLwlCdhA0YASYAaAHm2YpBCElMbUISEUFmkjLFldYmZn1ggj/7iyfyDV//vfzZX/wN0GE61lOiEIqEMFJBEiRkE5KQhG3+wyl5vixAPIsMFi86g8y/TfJvJQlbvFAO/nsEMIEaIJ5XAAKLF0rJC5a8YAIEAAgskAHzokmeH9sA6KbHvpV5gQQIHPzPIsBcJnOZxWUyWACAeDbzX0OAAUAGAAOIKwwyYMA8fwEWIP5NNPFfSwCAAMACxH8YGSykABlIoJHN4EIoCCcPftBp3vCNXom3fZs35MG33MAwrEFBKGhpulJpOWFAMhLYAgI7yUiUECo0BIJoSU0jAAcRhWVtZCR1NTLceS/nf/4POPdzv8nG3z2dfhjoZgu8nBCm2iBhJzhwBISJZmygiJSINLKxeL5KGszzMJABYFzMv4YAzLNIYIMFkrhCRILSyFwmiecVpCExEUGxSTeyQHWl2RABGJQ0iYiOfZvlyz+Ck2/3Olz3eq9E3niKsZ/TgJmDmqbIiMRUWkACDkiMMMVGDmwDEBFkJhJYQgYhMg2I2gXnLlzil3/x9/npn/5V/uHxzyBdiV6kRwygQArchDOQhAS2+c+RmGeykAwIECDAgAHxgolnM1cYEP9qalxh/m0CEFhcJvMcLECA+a8VwARqgHheAQgsnj9zmRrPnwDzggUgALB40RgEApABI/MstnkmdNNj38q8QAIEDq76j2KQAQPm+QuwAPFvoon/HgEADv4jSSYTVCqSIButDdQStGlgY6Pjrd7qDXjLN389HvXIW5j1QggASbwoZFBOhCpjFA5rMIRZtGRzgsjGiClhqCLvvcC9v/5n3Ppzv8HJP72N7vweNRrWyKwVJkRgigGDBQphm3+LmmCb58eAw2Qx/1ECkQEyRJpo4oEkcT9bPJAknoeFQwBY4CIkMcXEWo3lmR1Wr/Bi3PB2b8g1r/KyTKd2KNnRMlEN1JIwFAXORAEFmGi0AkrxorCNbQS0Bs+4/V5+4Zd/h5/8yV/hzrvO0fUziEBRaJMJFQDsBAnMfxrbvDCS+C+j5IrkX89AARfA/M8SwARqgHheAQgsni8lVyT/NgIX/q0UiWzuZ5sHQDc99q3MCyRA4OCq/ygGGTBgnr8ACxD/Jpr47xEA4OA/krOAJlQgqEDgNjGOB7zCyz6Kj/zo9+OlX+rhRElwQAtqNZL41+gyGA0OYQCBJcCk17iObE3Jpd/8W+74rl/Ff/AEyt59XJMVqzF0YkhTlhN0BQzFXOYAJGzzb1GaAbCNJO5nwIDDuBiLy2T+XQRYQkCkiSaemyQAbPFAkng2AwLAEoSwTYvA40i/UVAe0sIcaYfdnROceN1X4Jr3fRNOvOxjOciR1s0ornTAyhMqQWlQpkYtosk08SJJTNoIQUsyGlB48tPv4ru+46f4lV/6A5ZDMl8smKYEwE5QQxJOIYn/LLZ5fiTxX0rJFcm/noECLoD5nyWACdQA8bwCEFg8X0quSP5tBC78WykS2dzPNg9A2Tnz6M/mASQhCUlIAgDEVf+BxL9AgADxb6Lkv4cAAPFvJQlJSEISAKiikgiTk3FO9N3Ae7/PW/Ppn/5hPPQhN9L3okShjSO1Cin4l6TAAgss2OsrI6aPoEvo0tiNkUaJpD7jLp70nT/NU7/kRzjxR0/lhr0lM69Z9it2t5OhJSUL0VeyTUSKAATYYEAA4l8tDLYBkMQDWUAAAsRl4t9HBguEkEEWL5h4IEkAgLFBEgBIIIGAEpQSDAystjtqVk4eFG44n1z8+6fxpL/7a466FSevO0E/K0jJ2HWMVaRNRJBFNEwhsMy/xAIDkpBEUYdCDNOa06dP8Hqv+6qcuXaHv/iLv+Po8IgoQSbUWokAEDaXSeI/gyQkIQlJSEIS/+VkrjD/NgEE//MISJAB8bwECBDPl8wV5t9GQPBvJRnxAlF2zjz6s3kASTybAABx1X8g8S8QIED8myj57yEAQPxbSeKBJJEkXSm4NeSBG2/c4VM+9YN4l3d9M7Y2OsKJpyRUKKVwhXhhDCCew3wQEWIoZqLRKZktV+Qd93D+J36b2z//e5h+4s84eWliq0umesDYibZZKBb9IPopSBtswhAJaWMBAkn8W4R5DpJ4DgICEJeJfx8BFmAIQBYvmHjBjCQAkEAAiSWqDBJD6/HQI0Sra7oN46M99v7wr9n/yycy9oXF9hZd7egTkJiclGaqRQshzIvCXCELLDKhrzNCwTSNvMSLP5KXfMkX4x8e97dcuLhLiUqmCFXcTIT4f0HmCvNvE0DwP4+ABBkQz0uAAPF8yVxh/m0EBP9WkhEvEGXnzKM/m+ciCQAQksDiqv9A4l8gQID4N1Hy30MAgPi3ksRzUxg3gyce/egb+KzP+HBe4zVelggRCgTUCJwJBDiwDAIECBAgQGAB4nlUm25szBKKjc+f575f+T2e+i0/yvKHf5OTT7qPU2tQ11jPBlbzRrRKm2D7QMiBMWFhBcUgAwgLkFAE/xZhnoMkAAQYQEAA4jLx7yPAAgEByOIFEy+YkAQAEgiMGaugNexgvqpEEzk3u8cnpm5gPpgbdgVPu8A9f/tEVrfegzc7dk4fh75SEvquY8wJBYh/mbhCBklgUwo4G7apUZmm5KabT/MSL/3iPOUpT+fue88iChGBANv8vyBzhfm3CSD4n0dAggyI5yVAgHi+ZK4w/zYCgn8ryYgXiLJz5tGfzXORBAAIEFhc9R9I/AsECBD/Jkr+ewgAEP9Wkngg2yDhltxw/Qk+5VM+iJd/hUdSoiI6JBAgAwhkUGKJF8Q8mwABYUANA7PBXPijv+VxX/8DXPjhX+LY427n1KU1JWDoBkodYRqoU7BYF7qhQ60wVlEywVAyMIkAARYg8W8V5jlI4jkIHCBA/PsJsEBAALJ4wcQLIwkAJCwAYyeiEE2UTDY8YdaEQWMlhp5sHX1Ujl08ZPeuZ3DH3z+Jc2fP0V1/ko1TJ4jJWDB1QTEvGoN4JhkpIAuhgkmiQHrN9vFjPPShD+Wv/upx7O5eQgYwNkgCQBL/Z8lcYf5tAgj+5xGQIAPieQkQIJ4vmSvMv42A4N9KMuIFQjc/9u1tGwBJPDfb/JspAQPm38SV/5eUgAHzvILLHPzPIQDAoEQyALYBsM39RMdzkwSADYpCOqklaW0gJLookCOf8zkfzlu95WshV1KCnJChBUQGNcE2GSL7ZEViiwpIEG2iNjHEjKGInVZIj2Qk6zCbYZa33sm57/tlnvHjv8ipO/c40QSrBrWCDIBtACRhm/tFmkiwIAHZ3E8SAJJI/vVkY5sHksT9JAGQXGEbSQBYYPEiSSAAGSwukyHSABgQIHNZCig8U/D8SOKBbJMhAGQTEQDIgEEIQrRM7ieJZdc4txWsbj7FQ9/rrbjhbd8QnTjOUUuCirPQqzJm0kfSTSNjV5gIWhhIihvRCjUDASnRSuIwEMiQbYToyYBf+Plf53M+4+sZxx51MLaOtABQJIHBxlz1v0MAE6gB4l8vuMzBfwdFIpv72eYBKMfOPPazeSZJ/IeS+fcJ/l+SecHEFeJ/DvEsMhKXSQJAEgCSgOC5SQJAEiqBBCYRIMxquc9bvPlr8X7v907UErTWCITCmCskg4RDWEA2AugpxNToG/QWSqghVMSQAxvDhNcrunsucfanfptbv/pHue/X/4ibz605tpwoRxNRO8YCGMC8IDLIgMCAeE6SkAQ2AgQIECBAgAABAgQIEGCb5yaJ5ybAXBGAASQQLxIDAgQgLhMgc5kBAeIKCwieSQBYgAABAgNIIDAGgblCPIC5QmCBJYjAmAROrJLNEcb9Jbf/7ZO58HdPY9bN6Y/v0GphKOCALhMZWgmaAoCwiEwikwCQsAoZgIwsDBgQJi2QuOmmG7n9trv5279/Al03ozkIBYoAEmeCxFX/WwhIkAHxryeuEP8dJCNeIMqxM4/9bJ5JEv+hZP59gv+XZF4wcYX4n0M8i4zE85DEFcFzk8T9JAEgQWDsxjWnt/iCL/xETp/eAosShfQIEdgQyWVjmJSxTISIyfQt6FKERXaVtZI+TdeSLEk7d44Lv/7H3P11P8bu9/0qeetd3HxpYDEOKCfGWnAtNAlsZCODEBaIZ5NBBgQGxHOSxH8kSTw/AgTIIIEBJF4UBgQIQFwmQOYyAwLEFRY4QIAlEC8yAQIkASDAgAXpxIB5ADUMbAxma5m0J93F/u/+LTzjLN2xTco1W/R9ZTYmWYJJohhqBl1CzSScIJFFTCEk82zGgJRIFSNms8LNt9zEr/zKb7NeG5WKATDIYCOJq/63EJAgA+JfT1wh/jtIRrxAlGNnHvvZPJMk/kPJ/PsE/y/JvGDiCvE/h3gWGYlnkYQkJCEJHDyQJO4nCYVp2QATSqZpycd97Afx6q/+0rQ2UDTDaSICWwCEwYIWgEAATcyoYBhrMJWgNCjrxH2hWzf2/+hvuP0bfoSDH/xV9HdP45r9kTOriYyRiYFpHrgWJgkslEaGkACwQDybDDIgMCCukIQk/iNJ4l8iQIAFSLwoDAgQgLhMgMxlBgSIKyygAAIQD2RAPH8CxBWSAECAABsD2MgiDEWBy0SfjXDC1DgzFuqlQ87fdjsX/v7JDLsXOX7jaboT26xyohVBFAzIEBhkHCIRKQMg7ieQkE1aSIE9cebMKZbrxh/+wV9Sux7zTAJJgLjqfwsBCTIg/vXEFeK/g2TEC4Rufuzb2zYAknhutvk3UwIGzL+JK/8vKQED5nkFlzn4n0MAgEGJZF4QZ+F+krifDRKkRiRRozIOBzz8kTfy0z/6jSDRppG+9IREOpGEScJgQROAEWY+9Kw7sfREhskc2UxYjNAuHfKkH/5FLn3/L3LiCbdxHBj7YHtlDphgVlgtDAZNQq0jUshGMi9IpIkECwyI/14yWGCJDF4kCQQgg8VlMkQagAQCkLksBVkMAATPjySem23uJ4kHkkESAEpwS4oC+onDMtGlqE30a6DBpeNzVsCyLyxf4hYe8SHvyOnXfyWONnuWJVAGXQs6mw5DGitwGFkIAWDAgkBYok2JmVARl/bhLd/i/Th79oDazSGCzAkM4qr/PQKYQA0Q/3rBZQ7+OygS2dzPNg9AOXbmsZ/NM0niP5TMv0/w/5LMCyauEP9ziGeRkXiBREESknggSSAztYFSCpCk17zru70tr/xKL4YzKNFBTEAihG0kyAABXUJYIEjDQQ+EWYwTMzW6oyV3//Ff8MQv+HaG7/0Vjp3dYysSVVMFR8WM847WdThFqhAJ3ShKGkkgSK4Qz0kGGRCXif96BgwYkCABQiBeJAYECEBcJkDmMgMCxBUWOHgm8fxI4oFs80CSeCCLy4SQTaQJw2QTtTKUYOjEWEC1MJ9Mm4EQm8+4xD2/8MccnbvIiZuvoducozRFgSUcIBWwqE4EIAEgQECoMo1LalcJVTIbG1sLbr/9LH/3d08iIlAEYCARAOKq/w0EJMiA+NcTV4j/DpIRLxDl2JnHfjbPJIn/UDL/PsH/PwbxAOYKcYW4QvzPIcCAQSDxQgQviAEFRIGcGjdef4b3e7935vrT20wExpRI0kYSRUFijKkEkSaAlFnNOnAyX62ZDwPrp97OU7/np7j9W3+Cjb99KtevzeZqTZuJoSuUKRhqUKdCmUQZoR+hTAIZByCDBBgQ4tlkEIABcZl4/gyI/zwCxBUCkEBcZq4QL5gAxLMIwCCuECDA4goJIZB4fiQhiftJ4oEkIYlnkTBXSICAENUFNegGqA6UojhY5QRhuihsrc01A1x4yq3c/fgn0vU9J46dQIs5JQpDgSAA0SfYotVADkwihG1KDQxkSyxQFIbB/NZv/wnj1CBACCFAXPU/nXgWGTAg/vXEFeK/Q2BeCCr/KxkQ/7+I5yCDxf8MBgwyALaQzL/ENpK4wgBIQbYRCR7x0Idwy/WnaEOgmSmCmAQKUiJtJIMNIaZmZDFFMDpZTGZ2tGb3N/6Ux//Qz+I/fxwP3V0z1WQIcJ/0a9EPYl0LZYBI0TURLqSSsSStQlYTCZFGiOfHBonLxItGBgsMCPGCSDyLbV4Q8UwWyABgsLjMgHjBQsI295O5LAXiCgOIZ7HEC2ObB7LNA9nGNpIAkI24ooVREbaZDdClSASjQCZtehc8mBgHWphVBKePCu13n8xtf/fNXHrr1+JR7/rW8NgHUSjQFYRxCgNpKAZKkG6gABdCQiWRRE6Nhz7keq6//hpuvfUuFA1nBwmhBASAeTZJ2Oaq/0kMCAjAPJt4NvO/FJX/yZS8YAYH//cIDAhAPA8H/zMJMPezxfMTQGYiCQHORBKKAIMQ9oRIHvbwB7G9vaAEhKFMomTgIlpJwBQ3ugyOIhFQmhmLgCVlgPt+4Ne455t/nO3DPeqQaDJ9CtcABS1NhmmYgnGIpiANxjhMGGhCABb/XuLZLLCEBQYsnq/SzAtjm/tJ4gUJrpDECyIJ2zyQJCz+zWzzL7ENgCRs89xaEWmRmMQgAOEUSggbIaYCtZmNqfGwc0tu/6Ff5XG3neMhH/luLF75xVjR8GiGKoqCzQmak0nJFCYDwlDSFIRaki05tbPJTTec4RlPvwNSFAQBQhhhG2yQCIm0uep/CvMsFigA8/wZMCD+p7ENGEnY5rlQAWwjif95kudPgPi/S2Dxv46Df4kx95PE/YRIG2cSUeg7ccuDrqP2IpoBMDBJpKAk4KTPQAR1SLquR55o2Ti2XnPnt/0it3/Nj3PTxSPWbY9u0UPXEUNCA8u0UrAgpoZqYMzkRBLGgAATKf6z2AYJixcoeeHEs6WNMQWRABhZWPyLJGGb+1n8l7PNszTISGzTQgiwjRHGBFAMxcFYDIa+iRTsz6EvjVMtuPD7f80Tzu9yyxd8IKdf4aUYFz02jGMjohApZpNRMWuBuUI2SkDB5uaCm2++ltmsY2wTiSkKIMBGEvezjQDbIHHV/zAWIJ6Hkv8NbPN8EPxvpuT/LgHi+RMg/reSBIBtkDDQWiMEAmqdc+zYMY6f3MaYVGKSqSbrDgx0DWYt0BS4iW13TNOag35g49wF7vnaH+PuL/xebrh3D4Y1i+zolyLWiREpYYKQqIjKs6VMyiQPYPEfRRL3M2BBYjAvkCQkIQlJSEISSEiCEqgElEARKEQKECDxQOJ/l3BQKNhgmytMADIYmAQGEFggiT5Fs5ineOyFkev/7Mk8+TO+lrv/9M9o0yFtGGhhdmfmqIMWAqBPKFMiiTQQImohZj0PesjNbG5vMZsviFJoJFNr2AZAEs9B4qr/qQQEEEBwhQDxvxQBIIn/XQyY/9sMmOfPgPlfScJA2qSNbSRRSmE279nY3GCx2GQ2nzOb9UAhEWEQYCXChAMctFpoXSGBMJR7d3nGN/0EZ7/6J7j5aGBTa2ok3VToRuEQlpGEJJyJ00hC5jIBshH3E8j8R7HNA8kQCPGCZUAGZEAGZEAGEEAIJAhQACGIgAiIAAmLF4ltHkgS/x62sc2/lSTuJ66QQYAkZJBAmEhTDDKQBszUV8bamOrAqRw48w+38rgv+Bb2f+svUE5kMUwT5EQCYdFNjWqDAktYIgEE8/mMoDCfbbGxscmsn1G7DkVgIG0MWJDiqv/RDCRgwFxmcYX4X4gqCdv872NA/N9kkLnMwXOQAYMFiP9tLLCNIpC4rO97+n5GCdNsUJA23azHDiQoCc7EMuGCFDTBsktSwkBeOOTcN/88u9/z69y8L1pZcbA1EWNPP/aQSQAUkTJKE4gUTEoKFdmIZxJgIYFpXBHcTwaLZ5GEeDbb/EsEIIGEAYl/NfNMNiAsLhPCGAAh/jUkcT9J2CZ5/oLnZJvnZhsASfxrZCaSADAgwDY2SCIAbFIGCwMpY0BAy4nsze6xZGM9cdNBT/8Hd3D38CMsPnObxcs/Cs96DkqiCBZrQ5rSVyYnCALIqVFqoSCKCjggoMzmuEuGYWBqE1NrIJCEgMxE5qr/aWTAgMA8FwEA5n8ZAkASkpCEJP7tBATPK7nqX0PgAAfPwwIHIP7bKXn+BBa2kYQkBASBbZBQiK7v2dzaYr5YUEqQhkwRapTooBZssANFoWsNaPRObLNWYchCHA3MsrH/U7/F3jf+NNecPaSb9lnXjrU2maJjqgPWSAmQoSTIXBaGrgnLWGCBxRUyxkAAwQNZXCbzHGTAkEDyAA5ERQQG0sY2ZIIboaQmhHlOaUIjMJFKmpJU4mhIiWQkQRQyAklIIiOBRIJAyCCDgWawBRaykIXMZQmkEmTkRNmINAEUQzEUgwCLy2SIBDUDkIAl7idDIGzzryGJ+5krhJAEgLkiLAKQjYAAlLB5FJSl2NvuubjTU1vyoKPGzp8/jju/5Ydpd92NxxUbDQ4jSfVEVGxjN4qhNtEhiqErgSJpTgQgE6Wy2FiwsbXJfDFHEm4JaUKF+9lGEra56r+ZBQ6weMESSCAB8z+BxQtD5b9EcNX/I0pACJGZSCAFLRsGZrMZs9mMUgq2sQ0ACBARQYmgSASmRGG9XqONjm6YGCSYGl1A5kRP4+Kv/glP/MYf4bphTbhxVDtma6ijGSNZV9PJ1ASrAGD+Y1ggc5kBBBiKeRbboIY9IQvJWCACEMY0YCwgrpAhJBCMdBAChABhAByJSSAxgIOmBMCAipANGMsIIURnk0osSACDJWoGBbALFjhEOhGgNBbPIqAaEsgAJIxQJtGMMBmAAQlj/qsVm9lgODApcTAL+lrogYPf/Vue8Z0/wyM+7j3QdmUlcdiZrTEQpjNYyRRiAhQQEUhBRAACAEw6iQhmsxkRwTSMjONIm0YiAgBJ2EYSV/1vEDynAADE/1BU29hGErZ5INv86xgwz2KBzBXBv15y1f9gDp6HzBXGGBXAYDcigvnGBqUUSincTxIAFoCQChFBjUAJzqT2PdM4kQo2VGjFLGOi5MD4t0/hH778uznxtPuIAmM30XlGHRuzCdZVrDrTikEB5pkEAOLfRQACCzAYQCALA8Y4BEoUibJCQjEoAQWtgMOEoVgojQwZkBJhg41sDKQSF0BCFDCXhcRlNrIAkAUGIQSAMPdLRICFMpAMBhkMQIISgABsAJECJByiTIYGDjAAwgEJEAYbDCAAMCD+S8imG6EeBssqDoroQ9RMrj0YufOnfpu7H3UzJ97ljQnNcAnWNoGQG2CahDJQiiIQIIENxphEgswETNd11Fop68J6vSZtbCOuEGCu+p9LAIAA85wEFv9dhJC4zDbPhcoz2eY/ngBxmcW/mrjqfx1zmYwwisAJEcFsNmM2m2Eb2wBI4n5CIAEggqKgAGAmRLSgQ4xurGdBpOHsRZ7+3T/L1t/cxpkBlt2EnESbmGQmGdt0k5hKoYUICwyIK8S/mSRekBbGCCMU4DCEkBOckCZagBNkQkFkUBIiIQEQDogMwiAMQEqkhEM0GQwCDECQJEoQYMBpMBSEBY6ClVigJmQhIAhIgQ0GhxHCAmFKGmxaiLGDsYrFZCBRAwkyRIZAUGyM+G8j4RA00QFDiKakSzAjZ+7d457v+Gn6B9/Isdd4BaapsZboJWoD2YBQQigJiRBEiKkBGAQYJLCN3YCg6zpKKSzXK6ZhRBHYBkCAuep/JAMCLEAgAwIDiP9WAsxlkrDNA1Bt85/KAUpAXPV/i8VlMs8iAwIBCbRpIkqhn/f0/YzWGpKQhCRsc4VAYAsjMEgiMFMRTElYkKbNK5WE1cBdv/hH3Plbf8ojasXtkC4qjsLoAUmgwAYjShOEsAzi300Sz83iWcLifm7GGYAIgklmKAKJ0kxpprakTIBNkxi7YJhVhipclhSJalAaNxAQCd0ICRjhAlkgAUoSEeAkWxIOEiMLZ8OZgCkWSEQEQwmSRoZxgCNIQXOgqbIYGv066cakNpjV5KgDJEAIUZqpzchghDFIGBCA+C8zBSQgm8hglmAZDFHEIkx5xj3c9p0/w0vecgvx4GuZtaCEAUiEgVYMGEIYgIJoGAHGBklEBJmJ3VCIUoLePdkSbCSBzVX/kwksnsXifwkq/xUcXPX/gBIM4plshJh1M2bdDGykQBIAmQmAJAAwCAHifsY4TUigyrok0zSyvRrZ+9unsPvtv8Itdy8pbaDve6apMTRDBJIAQCAbBEj8VzFXCMBCrYADOShKVAwSyEy1MUUQRUQamukm0SVsCpYbCQFC2BApcBAuQCXSqBlGISDDTMVEKdhCrSEgKJRmyjSBhSUconWmyag0kIGRCBNUNApGKGMlHEAyhsgKWSBrggIZohlZyKA0ICQwQjL/1TITSTQby1SE06SEWuLSuOGiufTLf8+5x/wGZz74rdB8BrVnjEAJAaQaKQBjgyScQiGwQWAb20giIrANQNd1ZCbDao1txFVX/RuZ5yAJ2zwTlav+nxJg/j2EAPNsQgJIAGzoZzNm8zmKIDOJCGxjG0lIwjbYICGBEM8mqpMxAmfSZPqotGGfu37+t6lPuoMzRyPTljifa+YUrI7aEiOMCUwYxmJMIsS/jgABBgwYJAwEkIAAIWSTghQYEKYADuECSoi2JjwRzUjQihiqaaUQ6mFK1CAMMYGAcbXJVMTUFaaoTH1hVNBCjAr21Th0Y3Jj8MRQzCgRJTDCWZChi6ASdGk6BzMqPdA76ZwsDIVGeKBLM29BrBsxmECgYArRqskqkKkpopnSkmiBDXZiAQokYRkkDAgDQoBtQCBxmQ0yBkAAiCvEFRb/KjKEAJlmQOAQNkBgzNZy4r5f+WMWr/ZYNl/xMUwlSVcKUJx0CWMVkhBCgAVCCIEMiPvZBoQARVBrZSoj0zgREdjm30ZcYa76v0xcYZ7N/Auoknhutrnq/wMB5t/MAgwyWGDhSHAiAgRd1yEFmYkkbAMgCQDbXCYAIYwMIWHAQFWwNrjAOkfm2XH+z/6Oe379D7lhXEGZWDugm0GbKM1YxuIyIxxC/OtI4llsEEjCFgaEsBNkjMDCBmPAIAgXhJm6RpsntIRVISaQBQAWdRUEIkuy7ivT8Z51LawVTBYXsrKfySVP7GEuMXIxGgc5sUJcDHOoBplMOTFWsA0KQiJJ3JKaokQQIcKij2Bh2EyzRbBFYcvimMWxrud4qWxuw4bMIsRGE2W5pI4j85WZD0AxbRqpBEWVlmaScSfGKko2Spq0CAU4MUAYAxhEYCXGhIWUCDCAhRGSATBXhEEGA+LZbHM/SRgQAoMBJGRTJDQ2VhWmOtI/8Rnc9WO/yoNf7EbG7jiVSgBWgsQYAkwgRhtjJBGIZp4PYUBpIoKu72lTA0AGi38DcYW56v8ycYV5FhkMiMts81yoPBfbXPX/gfnPVkqhlIptJPFCGYSxRJIYCK5YOSmlZ50ji2bq+Us8/lt/ks3bz7OQWfXQLLpRlAzIxAVsI4l/PyMSXMBCFpBIBkwoMJBOFEEgkiQFqDDmRFp0FhlGAkfHUQ0OZzB0lXkuqNlzMBf3dhO3dyN3sObsOLB7eMQld6wyWYYYS2FVgkOZoQvoOuxCuKNa2EYhRjcUgSSMEQIbGbCgJSjJME0TmUl1Mm9mc4SNcc3maGYlmcXIsTpxY7/FjaXjpmnODbXjzKqyrmtajpRxYjaKDuEw6zBT1+gmYZnIAAQqRIN0gkxgnBMoUQiyIouCSInEpEzhCvFvFxIACShF12DVG0rj2HLF3b/6R+y90Sty4k1fk7VNlSgNVES1QGAZMgkbYSzAPH8G2wSiq5WxFLI1JBBg/rWSq/4/SJ4v8SySsM0DUHlBZMDg4Kqr/rVs6GpPrZWWiW0k8QLJYBCiAYkBENA7aJNZlKDQuPMnf4vFr/4DD0asamOoolsF8ynIaKyrqRb/XraRhBU0BSUhbEyCTAYoC81gGwFygyjIhUUz2SayD/oJuj1ozGjVrBYzDnc22NsunO3g9nXjrqMldyyPuPvwiAtqHNUOSk+p2wxlEyOyCEVhwjRMAGVshINoJsckW6ORSEED2jSRTmqt1AjSiUi6UqF0ZBWtmBaiCJYVjjrTJigyXTTCIwWohyOz4YDTCm4oM647tsGDNjqun21wzRRsXVoyP1jTtUbBbI6CEUQhEQ2jSGoUwsJOUEESouBMiIYRjcAYMIUECs/NAgziX0fAIFHajJOXCssysp41Frv7XPj6n+OGl3851ie3yFIpEeTU2FAHmBYJDYohgVQACZjnITAgQyiICNo0UaKQGNtcddWLTIBBErZ5LlSUPCfznAyIq/4vEABgUOMKgcWzif8otRYQgAHxLxGAoQWkRCBsOOqCvpl+bBw8+ek85Yd+nkdMYt5WDNFofdAZIoUDCgJAErYRgMS/JHk2SQAYwEYyrSYZxi6odagVIhulgatpfTIp6cdGl2KikZ1oXeKoLFmwX+ac7SbuKubpueTWC4fcMa25Lwp7UZj6jrJ5nKTgFigLxTBEo0bQh+mL6UNs9TM2NzeoWwtia87G1oKT8y0W854665hL9H1PrRVsptYY1muWw8jhOLA6WnN0tOToaGB9uGJ9sGI1jByuB4Y0k4JxTCY3TIcIPAc2Js555MnTSJ9rTh6d4/il5MbS8aBugxuOV27Kwmn39NPEYko2xpE6ARNoCuykddAiKCP0rTBJjJEQE6pGZYJsxBiULFhgnpcFyfMXgHheAWCz7ACPUBqK5PhK7P7233PXz/0OJ97zjVETy76gKPQ2kdAEKAlD8kwCzAsliVoKk0RirATMv4kFiKv+LzLIvDC2sY15DlQwDyTxHIzB4qr/CwwYZMCAgQDxAAYEFv8WtgFQQClBumEZANuEghdEBmPSBgkhbLNkoqqSR0fc+6t/RLnzHMWJBAIiDQEZJgXFYAlzhQHbIPHCSGDxTAYEgrAJGg1hF0hBS2gQDIQKlsloEAnZYXUMizlH23MuzMVdbeLWljxjPOAOm/vGJecLjN2c1m1jYGojbRqZphW1VLaPbXPyxHGuv+5aHnzDcc6cOsHp06c4c80pjh3b4tjmJttbG8w2F5TNOf28Z6P2dDLGiEIoEM9mm5aNISdsGKaJ5XJgdbhiPFhx4XDJpb19di9c4vx9u5w/t8ud5+7lznvv4ey5Xc5f3OPocAUWuGMqM+6Yddzbm6dME93UOOHGg1JcH+L6zY6b6wYPanDqaGJzvzFbmmRAAUSCAIwUFAEOyCTUIAMc4AKRYAMg8yySsHi+nFwmrrANgAEDdMlBHSjR6Magrnr2i3jiL/4mr/CGL8f89BmOZCIKkQabFokERQYCLAQgYZv72QbAAIKQiAgAMhMi+TeTgQCLq/4PkYHkBbENgAEEtnkAKpgXTFz1f4wADCRXJCBAXCHAgPi3so0EhGiZICFBOgn+BTbGGMCQaToC0izvuo97fvWPOLE2xWYtMwnqZPrJCEjAguBfzzL3MwBGiBSQlW5VKE04Gq2baBsTB3ORJaCZ0hqqwYXjc/b6Te6KwhNz4NblkjuPDjkPjF3P0M9YdT1rifWR8NDYPtZx3XWnefgjHsojH/NwbnnQjTzsITdw7altjm1tsLGxYNF3oIJDICjN1ChMAWGYnGQII8KiyaQbMgRCEsZEBBsxI4AslWPzOTp5DCEEDB5REW7gITlarzg4WrK/t+T2O8/xtKffwROe8BT+4R+ezG133sPRpSUulVrn5KzjouCoLXnqcMjG3hFbFG7oN3nU5g4P365cMw6cOrxEN63AE+M8WGLKZPrJlDHQqhK5AAWtTGQZEQGAzHOweKHMFeI5ySYGyFIZMKJQXFiUyvCEZ3Dhd/+S69/6DSjqWIbZGkWkSYwEwoBRAuIySdjmfgYsEMI2BgwYkA3iX8mAAIAECRxc9X+AEjBgAMDIwuI5mAQFBsxzoPIvcXCFAAOAEhBY/I+iBAcvMhkwOPh/wwIJCJ6TuUJg8R/BNhFBAraRxAsihAUlGyMicyIxhGl5iLNw7+/9Nf3TzjMb10hm1QdTbZRWCCBJpEAkWCDz3CRhGywukwEDprWk9B3OiZJQVVlPSZnNmDCtFrKaro5Ql0Q30LFg3cRY5gyL4xxszHmcVvzdco/HLxu3tZH9+QZx/BomB6019vYOySKO72zwaq/4SF7vlV+al3+Vl+SRL/EwdnY2KSHSZpomMhNJZAMikIISgW1SyeCGDZOFJAKBRNpcJoENQFMjMbYRIAJCSCAZZNSCoEID2biKrbrJxsaCa6+BF3+xh2K/Ei3Nar3m6bfezp//8VP44z/5S/74L/+O2+89xziZftEzW5ykn1fClSdME3+0d4kbvOTRWzNe4VjHI9hme93QuKSOh/RuFJkagk4cjYFaUIrAgSwIQEnLBKAqsMAWAmQus4xlRCCukHkWC0KghLouUDuwcUxsDIVrx45Lv/iH3PTqL0d58ElqBmvmlNbRt+Cgir4L5EYGFIRtbHM/SdjGNkhYEBE8iwJI/nXEFQIEFlcEkPzvIsBcJUBgAIMSMCAsnouACjbCYB6Iyr+Fg/9+4nmJfxULEFf997O5LGVqKVSCIjE52UzBvRc5+t2/YfvcEVsHa+gLYyQOoRQAYZM2RpgEhCRkcz/bXCbzbALEovRM40SLwqiGq4kw9oAiGOYm1egyCfcMU+Gw28SxyW0U/j7hb+67l9s8cHEW7C86hrIJ3RbTcmS+6Lnmhmt4yxd7KC//ii/Fy73cS/Lwm6/h+LySTUw50cYRSyARiBIFSUwYEAC2AZAEAALzQAYMgG0EmERpJBCABBYANhiDTZGRAAtkZLCgKgibaRiAINPM+54Xe/QjeKnHPIT3fp834o579/jLv30yf/KXf8+f/9XjecZtd7C7e8h6aETtOIot1gn3Lg/4a5sHOXiJzRM8dr3FQ6YtDr3PTEcc9muqk2ljzpRmsRyJAmOIkqY4UAQG0uCWKLjM4pmELAwYCMDiWQzYQTFkAxdIRFMhPXHs3CGHf3cr9/79kzhx3cuj+QyNE2mhFJKwwJiwMc+fAEn85xFX/V+QXCbzwhkwALZ5LlT+VxPPweKqf4n5H0lgIEmwKRlUFUoVNcTe3zyZoz9/HNcu15QwQyQgYhIktABhDBjzHCQeKIHgASwAjlhSa6UQlOhpTtxMXwSZzJcTY51Yb/Ys+03um815Qlbu2x943DDwpEns9tu0RbCOiakNbM86HnbDCV715V6Kl3u5l+TFXuqxXHvDCfoCCpOaOGgTNQuVghSAwTxLOpGCy2QAjHmWFIoEDBK2QSYJBBgjDEAYjJABDOYy2wBY5n4CkJASzGUSOE0pQdpM08SkgSiFa6/d4I3e4KV4g9d/SS5cOOL2Z9zF3/7lk/iTP/87/v4Jt3L7vfexlx2H/Ql23XHnsORvl0sesZ54FD2POH6Sm9nm5HTA8aM1G0crbOFIcGAZSJoECBQYEQk2l1kGQFxhG4AExDNJABiRAgG1AQJHUEi2J+N7dtn947/l1Cs/hlIKqjOawAQoMIlssAEwzy0B8dwkAQDm305gcdX/BQYAmX8NSdjmAahc9f+LeD4EmP845t8qQhhToxIEzkYnuOs3/4Rj91xiLhiqiTbRpQBhiaGCLJSJDOI5SUISBoQBkMGABSAiAmUjCNIGidJ1NEQLIwqrrU3u2l7wuNH81cHAE7Tk3i7Z39ikMaNNjeFon+tvOM5rvsJL8Hqv+yq89Is9lJuvP8l8NoMImsBTQhSyVhKTgkzjABAPJASY+xkDgACEbMwVtoEEQAYwxhgQVwiwjQSIy4S4zOJ+5pkcAEwCDAJKBBiQSM2Z2kREg5yITK7d6bjuxR/CK77Yw3n7t3ot7rjrXv7orx7Hr/32n/Lnf/tEdi8uqbNNlgX2Zo2/zzWnD/d49Gybl4ltXnxrkxtjyXy1ZCzGCrqEAIZqsCkJJggMCGSeg4UwAOIKGRBXyIwVSpr5BEiMBTLMWJMyjqz+9PEcnj9Pt7NNhmmYVAEHNY0NKZD5ryeDxRXmfx9z1QMYEP8eVP6jKMECxH8NAwbEsyjBwfNnkMHBVclzEmD+44h/EycFM+QEJVAEvcR430Xu+NO/5eXX0ObQMJIgRT+KscLUCQF1FMEV5gEsQMhGCDAiATDCClp2pAwliExqJqrCzdSY84wz2/xNwN+fO+DPMrlnsYlrsJw12rAiDnd58ENv4B3e4T14yzd6NR78oGuI0jEBzcFSgVJ0MSEC3KEUURJpJJ2gAhIAtrGNJMK8AAaBEMYAQAAgEgBjQDyQJJ6TwOLZxP1SBsAC2wiwITOJCEorVAVkg+iYaDRAXc/aJo73PPa6h/PYl3wE7/y2b8xf//3T+Ikf/yV+/rf/gP2zB3i7Y92Lodvg7nXyuMNLPIo1L3lqi5eJ49xyzyXq0Bi6Qu/AmIJRmHQikqYgDEECwogUiCvEM4UAEOACrQCTickoxSQRNVguRFLxU+5i/ZdP4djDH8HFbIwBIqgpopkWxghhnlcA5j+HAYESHIC56n87AQYEiGczYJ6bbQBsIwmAyr+HDJhnkQHzn888ixIskLlMyQul5AqBxf9JSl504j+aBJKQxPNKni+JAGKacC2MAVQxj+BJv/eXLG6/SNZgzQASOEiJlJEhmgFQmpQInk0ISdjGFgGAQYCMQjgMRfQ1KMuBOpqsHfvzORc2eh5Xza8Ouzx+r9FYcLS9yViEwnQaeMWXfDDv8tZvxhu/2etz5uSCHNaMU4coBEnpBB4JErtCFZIJJzlMZJiIwDbYSAJACiTA5oWRjcWzyFxmrrAAg3hRmQcyxogogVsiQa1BawkpUiCJNibRFShmtV6iOqfWBdOUxNjY7Cuv+covxuu/0kvw0bfdww/8yE/xU7/yq9xx51lSx5jmM84tOg5Xhb++uOKvF/D6x4/x6BRbhyNbRyv6qbHu4WgjWBexdQi1CWUSzYBpEaREhBCQgAwGLJ5FBkKsO1EsMBxl0o+C1jgclpz/3b/mhrd8fcqsMlRTJ6MMGjABJQNkrkiuCJ6bbf7jmCsESv5LOfh3UfIicfD/jgNkwDybAHFFcj9J2EYSz0TlX2RAPA8lV5j/HgISEMj8m8jg4P8e869j/s3E8yHuJwlsJGGbFyaAoqAUkQVAjIdH3P27f8E1uxOjkpiMw5Q0gZmKCJuSIIMMFpfJgEASSCgFThzGJTETqoExxUHrGs3JtCEO64yzG5s8vsDfro/4q6OB21UZN46jUoAV15w5xiu/0mN4szd/PV7hZV6Mkzs7yMHYYCRQlwSNItOaCRWclQQk4xwJia4EiXAaCbDBPJNJIDAvEgMIgJCwjSUAEGCeiwEBAAaZ5yaBeCYblLglSATgHjJNIGoppBtMZl4LMGAKdqAaZDaa14zAzTcf5xM/4f15m3d4c37nd/6M3/iVP+RxT34ah3sjQ92kbR7nd7ziCXmJl1bhVbdmPLbb5PR6oIwr5itTAvopcDRaSabSkCEQJQ0SABIYMCCuSCASUDBVyIRIqAq6UWRL5rPC/t8+jbzrIvmwGZNMl0aZrEOkRDWY+wX3M2AJMACSeE7i38f81xNgAED8q8k8m3n+xP8vAsyzWCAuk3kWCaAABoxthHgAKv8SGSzAPAcLZMD81xPPZv5tBBb/N5kXnfn3EGCusA2ABJL415CNaUwyEyYEncTenfdx/h+eyDVu1DRjBIHJTCQhGQvCAsAC2ZgrZIEAJ8UgzDQzwwJcgZbEyvRr0R0mB4vg7ut3+IfO/NnBIU88aJylYyrHaU6G4ZCHPeQm3uSN35TXfd1X5FGPfShbWxvgJHMiFLQJpEAYI7AIAAMywRUSgLGNAAGY5yFeNDLPZABsLpN5IcQVBvF8yTyTARAC8Sy2kcCYRgMBCBAAGERiwAIogGgkInnYzdfwsPd8K978jV+dv/irv+dXfumP+LM//CvOnT8gFz13lm3uZOBxueSRXfDKJ+e87HKT6+85YHuECbNemGEhhk6UBv3RxHyqoILF8xU8JwMpIyBGkGCeE+fuvsDu3zyN+cOvJxJQkkArQbQgZcTzssA295PBNpfZKMDm38n81zIIQODCv5oFMmDAPH/i/xfzQAKweG42SAkYAEnY5gGovBA2V131X8QkwhEkUDAhs/u4p9LuvcCsBAwjIWEbSTw329xPMs0iBMUQmFYaWYwEYVjbFIQiWPbGm3NuOzbjV5cH/M7exNM1Y39xnHBPHh1y44kZ7/k2b8LbvsOb8NAHX8/mvDA4SCc46UoBm8yk1AKY/0tksPh3kQSAWyGigBtFiXPiujPHeNM3eHVe+5Vehr/++yfzoz/68/zar/4heyuR2zs8sYzc1pY8bnmJp9Lxag85xo3Lxtb5Q4IgCOqQFENRMJEQQhKyABD3MyAk8SwCGSwjC5N0Djb2Bu78o7/mUW/2SkQ2Go0shcQUIADzryQB5qqr/jVskLjMNs+FynOxzXMSV131X8ECJNJGJMWN1d8/nRMHI330gHE2IgILJCGek20kIXNZIgBSjXGWZBfMJzi2nwwWR7Oeg50Ndo/N+GtP/Ppdd/OU1nHp+HXkbAO3gZ0O3uztX48Peb+352Ve8sGscokpjFlwG+lrh1Nka0iilIIkbP5PsfiPU6CUoE0TclIiyEwKQbe1weu8zivwBq/3ivzl7z+eb/yG7+I3fv9PONw4wTQ7yTM056eX+/zu8hxvcOwErzc7zYn9NYtLR5wcK7SJqZhpVmkGpREmHISEBRbI4vkxxgJJVMT2Mrnzzx/Poy/uMwNSiSUyk8KLzuI52Oaqq/51jG1eACpXXfU/gAEbmk0PzEtFe0dMT7ydU+tkbCtmBcKiKlhnowCSeH6CQOKyFFCCDGgW0xrmwwzP5lzYWPAPs8Ifnz/Hb1rsbV2HtEmzWOSaV3vlR/Ih7/62vOarviSx6Dhcr6jqAWM1ailM04SAEoFtTAMHV71gUmOaRgREKZAQpcMGl2AcBgZPvOQrP4Ive+xn8uu/8bv84I/+On/3N09mPVWG7gzPKEt+8t4LnJ9WvNzmNi92/ASzc3ssgCwwdKKMBkAIxLNZPD/JFRNJEUw5sXBP3nWWg1vvYBYGGWyUoCjY5l9mQFx11X8iKldd9T+AgRKVcFDGpC9ivPcc6yfdwTUOsjTSgZoJBCGEeG6SkESTCASABFAoY2CZ5aLn/Jkt7pj1/MlyxR9f2Of2OufczknGac28TLzKyz6ad33b1+UNX/eVObazwXpqTDkRFZgmKoUwTAIhAuE0CCQBCYj/SyyeRebfxTaSENASbBERmEQ0ioRLx8oT/XbPW771G/Mqr/yK/Pov/x4/9hO/yuOfcBtdFo62TvO7B4c8dXmJl19s8oq37HD9es3G4ZLZlPTNyDxLYoQQIIPF85AFEViJSWqIbrni/JOfShw/jgRqpqSQhDDmRSSwuOqq/wxUnoskbHPVVf+lBNi4mQ11FODw7nvgwj5laLROZBoQbgaJIEgnknggSTSJoqDaYAgHZZ2oFu47PeMP54f87sGdPLXNObt1ksOyRV5a8bAbd3j3939z3vxNX4Vrrt2ilp6LBToqPaBsZAhLkAAiLCSRJMJIxjYg/jvZ5gWRxL+GAfMAApl/MzkAkRhFIMxEohA2BCJUIBu2aZEcv2bBO77LG/Kyr/pS/MTP/Bo/9gM/x9n9kaPtHfZyxd3DRR6/Hnid7RO8Urfg+F1LSms4ICUMgJCFAGSeh6A0IASZRAUrqdPE3h13kRsbYFMMJUEFzIvOXGFAXHXVfygqL5QB8b+PAIEFiP9vnIUHkoQk7mcakPz7JTaAAFAYECBsIwnbANjGNojnSwg3qK3n3MbAQ+KIduudLNYjdajgoAnIRrPpEXbiAEkwTKiKxWRW80L2DU0rRlVGxHapXDy2wW07J/m9/Uv8zkXxlO2HsL8BOR3B8hxv9YaP5NM+9eN5+MNupJFQYGrQJ4RMGhCEDW4ABAkCAxKX2QLEc3DwLAmSIAp2giYgEYktQpVaK+O4RgHOoFrIjWWuyT6oqngSlqgSTaACs1LAYBV6hEkMGNEQpgEmJ6NxQMBgaDIBqOsoE8gBRUQCVNYlMY2waDaBqFnIEOERMABGGAHiCiMSAZBAcIUBY8A0AAqAAQsAZ1IQSGCIGlCCRz/6QXzKI9+fN3r9V+WTP/FL+Jsn3MZ4coNld5Lz60POnd3lYt3gta+7jmsO94m9iyzmBbfEUVmXoK4ai3Vh6AoUUzwBJqNSKDQnUSvKRsnGdqn4jkv0NzQSGPugjCuclYxAJC+IAVkIsM1lBggg+E+hBAyYf5sAB/8pHFz1/AQwYTVAPD8yLwyV/9PE/3eS+J9CEi+IDUiUGrRxTRkH1ucusbEamWxsY4ww98sADNka2RdMo80TotGNMzYHE1m5tD3n9mOFv9kKfvvirTzxqHF++wSHXlKHwos95CY+8gPfhrd8hzcAgsxGIMahEaWAjSz+tWwjCQDJ2FymamywJyRhJxFGCmSTmazXIyoVHKSDo/WS2azHNWiYaMLDxDgO7K0G9lcT+6uBw6Mlh8sV+8s1h+slUxtJQKWnKz2bizkb857ji8KpzQVbs55uPqPrO/pakRsRlVTiTEIimRhHU2rFmUQNZEMOCDG5IYEkAIwBEAICzDMVwLxwBpnnR57RJli1iSjJy77cY/jpn/1OvvEbvo8f+Ynf4p5Lu7Rum7vnhV8/WHFHXuD1jvU8ausMvnjAxtCgiN6GMK0zUpIRjBKkKA1GEoLLioK+FOYO7rnzHpYXLiA3TBIVRho2SOKqq/6bUbnq/xxJ/M8hrjAvnJCC1hq1JBsGLh2gEazEEgKwAWGMDAUxFVFKYZJZbwX9OLJxMAHB3mzOU08c44/qkt86f5anpWnHNjhgxc7WCd7qTV6HD3jPN+fRj7iO1TBQSqUgmqGLDmNsI8xl5kUmifsZYwzAlKYqkApgpEJLk9koKpRaaUpURMvG5IGz4xEXbn8Gl85d5O677+PeO+7h7LkL3HP+Aufv2+PspTWXjiaWQ2NwMFioiKZGyiDRhehoyI25kp2+cGxzzrHjJzl14hSnjp3g1Ik5x647wTXXnebUiR2OnzrBqVMnOL5Y0MsQyZgGBAROUCkoBCR2IgkAMLiRLshCCGRSSSH41/I00tWeARElGIcVXS185Ee+Gy/1ci/G937/L/I7f/SnLLuOe7fE/jhw1+E+rz47ySufPM3D7juirg5AE+selnPoRpBNEAgTQBOEAjAtG9Nk5jmDS4fo8IheYtVGXEQkWFx11f8EVJ6Lba76300S/3MEkABIAvMChSHDzIrohpF2cEAgMgAZDEJcIQAyhENonJgH1GXSAnaPm6PSc3fM+bWjA351WnHP5mmOasJ4wEu82KP46A97D17rlV+KY1sLAGo1KCnqoIENbo1SAptnsXiR2UYSSCiEDaGgtUQ2kkgnFFFrh4CpmbPnLvHUp93Kk574VJ7wxKfx1NvuZPee81w8v8vRamSaGutp5Ehi6rcpi5NsHLuOjetOsbmxw/ZsgfsNusUMOpFuVCXVAx6WtL19lvu7XLx0kd3Hn2M8vJ0YJmYxopnZmBe2Zx3HTm5z43WneegN1/Hij3w4j3zkw7jxobdw4vQOtQtGEgxtmpCgREAaWyggaRiBKqSxDYV/k4gJEygACqijj4LTvMFrvgwv+egH8VM///J803f+KOcu3sOlnQ0uDVtcvLTkQm/eaLvnhq0FuVwxU2U+iEgzFogmbDEWUxsoE0lQCm5JtEbsL1nddY46gUowZiMcGJB4vmyDxFVX/Reg8ky2uep/J0kA2OZ/FAsJQIB5YYTJNqG+opZ0qwnvHqE2kZoQHRJIIIRDWDAJik1EsHChu9S4+/SCe0+Jp/Zzfuve8/xFdDz92HHaAGVa8zZv+SZ8yse9Dw+5cYu2WhMpVDqIifV6pNUARASYwOZZLF5ktrEEIQBsY5upDdRSsSGiMqs9R8PIbbffw5/96d/ze7/3x/zD3z+JO+64i/WqUcuCqkuUVkhmrMs2h1MlN7aZ33ATp256MPMT1zD1G6xLcEQwKBgjUNdDN8Oq1KjMarLoxLGanKwwZ8JHlxjO3se9T34Su7fdzd65u1ntrcgK+xcu8vTH3cqfCHKaOLa54PpbzvDYl3gUr/jKL8fLvtor8rCbrmVWK1M2xnFNYCICECJAUAwWYAHCNpcJQLwopB67EE4MSGJipPYd42SuueYEH/j+b8DLvdyj+OzP+xb++u//houz4+TJBb91cIH7xku87k3X8qjhBmZPu8T2ElrfGDcgbCKFMVhUBYmxoNZCmxr1aM1w30VqQimVlcycIGXAPDfbPJsBYZurrvpPgm567FuZFyrAwfMyyEDyP48AgYP/6yTxr2UakDx/ARYg/tWUAEASEWxtH0MSKchsRIhw8HwJlJClUIc93vzEFm982yVuetK9DP2aqAVZlMkUFygBadSScFKiUtSR7nnctT1/eVPPj9/6VO5Q5bDbYNlvcaZWPuwD34X3fa+3YlYH5rM5GbDOEdSjCWoX2CYzkURrDUlI5orgRWEECgBMY2oNgIggIsiWTOuRO+86z+/+/p/xy7/+2/z9457EvfdeIqIyn80pJRDgFC57FBfWbLHevI7Nm1+CrYe+OOP2DutM1k7WTiYlRIFuTi09SSFjBrFAtUMlUUmoI30nulmw0QenOrh2VtnYP+TirU/hzr/6C+573JOYDQPykqwjmkb6Zto0sF4dooATN1zLy77YI3jt134NXvO1Xokbrj/OYjHHarTWKKWH1ogIAJxgg8IAGCDEiyYAwIlUSDdUoWVSc0afoq0HzMiFi0u+9Au/h+//jV8lNhfMh4HZeo/rVwe8+Q0P4zXOFh503wGFJbsbE71FpMAJiJ5CphmZ2G4iU9xz3TZ/9tDr+LGDJXeWGauADTpMA4nn1jC2MVAtBKzHgdVqhdOI/0RKwID5twlwcNV/pQAmUAPE8yPzwqCbHvtW5gUSILAA8ZwMMpD8zxRgAeL/Mkn86xhjIAHzvAIsQPzLBJhnSxBAEhFsbe+gCJqNnUSIcPD8mERRaIjFcMCb9T1vfNsuD7rjPEfzhCq6hJxMpUAE2FiJBX0r7G503La94I8Y+dlL93LX8WOsSqHHPPKxD+MzP/wDee1Xf2mymjYVKMZKJJATqGBAiQEMkrDBJAJAPJAkMk1I2FymgDSgAEy2hmVQsH9wyO3PuIc//bO/4Q9/70/4m795Aved22d0ULpKNw+wmMZGiQAXTGHMntg6xuKhj2T2oEfQjl3HrntWGTAJK7AStUQRGOFqova4dFgd1IpmICVRCtkF6jvqvKMXnJx13LiAa7vk2LRmefs93PFXf8dT/v4v2N29i7Ia2HLgHKmM4IlDrdFKRFTOnN7hJV7i4bzSq74cL/MyL87DH3oDx45vUUsgwDZY2ICMAtKJIsACCQAwz086EaYoSAMKLNHcCImSAa1hTQAsD5Mf+dFf5Ou++we5dHZN7XvmwyGnViveZH6GV7G4ef+QkodUB4VCbWZUUlsA4IDNoaFx4p7rjvGnD7qGn2iNW0vPEIVZCmRAPLeGscGYYgjEehxYrlaQiRD/aWQgAfP8mSvE8xfg4Kr/CgIMCNSABojnR+aFoeycefRn8wIFAIhnEs8iHkCAAPE/h0ACxP8HkviXGWQkAPP8CRAg/mUBGGRA2CCBlEhBN+uQwBiJy4Lg+RGQAJnUMnHz0YpH709sHq1pvaGIPkETWMJV4KSmIYOcb/HkY8HPapffOdjn3u3TjFowLz1v95avx2d+2gfzki/zUHBjErQaTCFEUFN0CQ5AAEKI5yRAYCMJ20jCCEkAgLHAMiZJJ30JFMG991zgV37l9/jO7/4xvv3bf4Rf/OXf5qlPu4vVsjHr50QNogg7IaGUyuTKpA53G6y3H8yJF3tFNl/s5bm4cYpLZcZoIyDS0BJPBgsMGARIIBlI5IaURJgIiC6ZFdGF6LqOvnRUVdwH47wwv/Farn+xR/Hwxz6CY8e2We+t2N9bMhHIUGiUDmqZQSxYLxvPePod/OGf/g2//dt/wN/91d9w9twlNhYbnDx1ghLCGAxEwTIKyDSlVADshiQAJPFAkpCCREgCoNgEgQgyTIZpXDGbF176ZR7Biz3q4dx5+1nuuXOPdWxA6bhrfYmLi+RM33Nq3ahRURrTsEyfBQEQhJO5G0f9nLu35/xDjuzO5mR2hIwNkrjCXCHMFQIkQGJqjXEaUYIk/v0MAsQzicvEcxEgQDwn8fwJBAgQIEA8k3j+DOKZxFUvKvEs4vkQIECIF4py7JrHfLYkJCGJ52TAgECADDLIPJsAAQICECBAgAABAgQIECBAgAABAgQIECBAgAABAgQIECBAgAABAgQIECBAYPH/kcIggwwyxoC5wlxhnj8BAsS/TIBBAAJAAslIQT/rkYR5tiB4QUTQWTQGbhoHHn3YmA8rKAORYrLYGIOxN55PFBplKFzc3ObvbzzGjy13+dVxxaWtLdZlixkDH/eR78WHfPC7cv2JDVRgrEGlIIKQKAjZINN4wQQIkMT9SilAITHJiEqj5YgtSu3oSuXWZ9zNd37Hj/DVX/Xt/NiP/RKPf/ytrI4mUKGWHggwhIQFgQkVMsVhE2yepD91Hdq6jhUFNrYZ6oy1wQ6Uwq2R2cAGDIAELoIiiIIVEAXVgguoiFLEooh5CTYLHAvYLMF2KSwMG7WndIX58R2uf8QjuOmxL85hJnfdczejJ6KYxZgoZowpIipROiYHR0dLbr/1dv74j/+G3/yN3+NJT3oqp0+f4fSZE/TzACduE0UFEWCoJchsyEIIJJ4f8WwCQICQQIAkAiGJyOTBD7qZl32Jx3L3HffwxKfcChsdlwKeNo1caksedPoaNg4a20cD03wgF4XSktmQlCkY5iJ7WEXPndsL/p6JS11PZqUqQUIYMM9mjAADICAUtGxMrYFB/HsZZCABQIAMMgAgcIAABAgIQEDwwonnS4AMMsgggwwyyECCBACIq/61BBIgQIAAAQKEeKEox6559GfzLzIAIAAgAQCBAxAgQIAAAQIECBAgQIAAAQIECBAgQIAAAQIECBAgQIAAAQIECBAgQIAAAeL/KykBAwYMJGDAgAHzggkQIP5lAgwCEAASSEYK+lmPJMyzBcHzY4LiQmcxaOBB48hLLpP5MDCbRiqFJpHFjHPTlCgrU+zwhNMLvnv/6fyeJw43r2E9FTyc5xu+6rN5p3d7Y8pMbJQ5ykoKJAgHYZABgWVeVJK43zRMlJJEJOthoOvmdGXG0592H9/yTT/AZ3zaF/OLv/hb7B9MRO2hFCDAAgchAUnUwpQjUoKCKYPFiWuJY2dY9ZtMbUVOayTRb28ylMCAbMjENpAgIxkJHEANiAIqEAVXQQiU1CrmpTArwWYXHO+CE705MS/skBzTxIKRYCQkFrMNXuzlXpozJ05x55OfzHh4iSyJE0KFiCAFVtIXAcZKjo4af/mXj+dnf+aXue32e7jm2uu55swOEZAekQKnGIdGV3tACCGLNGARKoB5buKZZAxIQhIhIUSjshyOOHXtNq/4Ci/BPXfewZ/91T/Q7ZxiKMG5aZ979va5+fj1bB2ZWcBQRlLJZa2wnk/k3Kyzct/2gr8Pc3E2ww4qCTLPjzEgDIQhEC2TaZyQ+TcKwIBBBpIrkisMCAAcAIAAAQIECGRAgHn+DBgwYMCAAQMGDBgwYMBAAuIy8UwCAjBXvagECBAIcAACGSFeCMqxax792bzIDBhIIAABAsT/HALE/2/Jv50AAeJfJsAgAAEgARgp6Gc9kjDPFgTPnxCipJnKwINXAy+zn2werVi0wGlUxThLSCi54MLWDn+8U/j+S3fzNwWGzePEOnn4Y27h2776M3i9N3oVphwJB1ABU4uwQTIgwFjGEjLPl20kAWCb+6WTrggMRqxX5nF/fyvf9I3fx5d9ydfxy7/824xjsLV9iikhSZDBous6xhwJAZjRCYIGEB2L49cw2znDOmasM1CtQGEcE2qlzjfICTxxRSZkIsA8UwhqgSgQARFQBRVUTV+CvlS6Wlj0hZ0abHfJyRlcu9G45tjETaeCRx7vuGUBx7YnyrTkwQ+9hQc/9KFcOHeRS7uHCFMjkSckUzxiT5RSmQAsZrMFmfC3f/tEfu5nfoMnPvEpbG4d5/iJ43R9JQJKCVo2QgIJBIQQAgzieVggAIF4NnFFUVBrz9gamzsL3uANXpva9zz+cU9iOhpZb8y5K8z+4YqdnS16iW69pgR4VsEV6kinicw5925t8PdhLs5mpIOKQTwXA8IACAFhkETLxjRNYP6NBBgAZADAAIAAAAMCBIgXSADmP455TgIECDBX/WsIEM9JCPNCUI5d8+jP5l/NQIADCECAuep/BtN4bpJ40QgQIP5lAgwCEAASgIko9LMZAAYkARAEz48kZIFElokHr0Zeej/ZWa4pAZmmdQKbjDl78+P8aTU/ubqPv+1mHG6cZj0OvNorP5bP/JyP4JVf7iUYMikOZhQUIsuEc0QqPItAgHjBJCGJyyQQGEMEQrSEv/v7p/Jd3/0TfN3XfRe/8zt/wtHRyGyxSSpAlbTBIISAKRMEkkiAEowJrhtsnLiOeuw0+1kZ6HCpzBjwsEJOspnZYgvqnFQBg5xgIwMShKAElEBRQAERqAQUUMCsFBalMu+DzS443gfXzILrFhMve+OCl71+k0efmHPL8Y4bjwUPPrHgzLEeGKjzOSevfxB3nz3k4rlz0AaqjGgUTeDEqpgAOsY11NpTamVqI497/O381m//Abc9405qnXHNNdeymAUqkAbLIJBAAjAvkHj+BKJRswAdo5Oo5pVe+aU5fnyTpz7hqdy7P3CwscNFJs4Nlzi2uc31ueDEAG7JJMFsJDQxtQX3bW7wN8VcmM1wBtWJASGeTQAYASBABkm0bEzTBObfTwAGBACIZzNIgHi+ZK4w/7EECBAgQFz1H0cYMC8A5dg1j/5sHkAS/zIBAgQEV5j/aJKQhCQkIQlJvFAyiGcS/x9JRhKSkIQkXnQCBIh/mQCDAASABGAign7WA2BAEgBB8PwIYQMC14lbVgMveWiOr0ayrInoGPqObikubm3xJzHxo6vz/E1fWM9P0A7EW7zeq/DJn/JBPPYRt+BmSilIQgg7AZAq90sZY2TAgHiBDDQnCNKmZdJ1HXfffY5v+/bv56u/9rv4vd//Ky4drOn6OUTFdKRFRAGSKEKAEJIwz6RCs6D0bB27ln7nNHvZceRKi0oC5IRqwUBrjWlKNo7tkCGaA2yUAAIFqEARRBClgIQioAiKqBHMS2GrKyw6sdWZk8Vc0695hYce5yXPdFzbJVulEC3pJXrDiVq4eWeLYaNyaTHn+DW3cPuTn8Hy0nkKDZEEDUWh0QMVEJIBsEEUoq+sx4knP+lW/vD3/4zH/f0TOH58hxtvvIGoBduYfx1JPLchgmhGACWgJXLy6Ec/hBtuuo6n/N1t7J9vrGeFixo5f7hmc2OD69ewvTJNhTYbCDfsLe7bnPE31Vycz0lXqhNCPD9GAAiQQRItG22awPz7CUA8mwAAAwICEMggAAGAzLOZ/zgCBAgAECCu+tcyCBCAeBYZYV4IyrFrHv3ZPBdJSEISkpFAAjAgIIEABAAYABAg/qNI4vmRhCQkIQlJPJsAAeL/LSX/OgbEFQIEiH+ZAIMABIAEYCKCru+QBBK2AQiC5ycsRKCSWCMPXSYvcdDYWh1wuDDEJkfdjL3tOX8ajR84OM8TdnZYbhxnfXDIe77Ja/MVX/4JXHfzNnNXVEAYCTKMAxAgEM9kEM8kiAhaa4QKUmI3SgkyEyQSkTIRYHf85E/9Fh/1YZ/Ob/7GH3OwvyZUsUXUjkwQJgJSCQEWWKImEGISlBC9G/tjgVMPIo5fx6FmLKMnoxKGLk0lQWAaRZDDiNQx29xhIPE0USysiiSIhBCUAlEgAodQKUQVXUkWpaPTjI1qdgqcrMGjrut57Zu3OU5j7kaXooskgWKY5cgM2NiecWlqXKwb3HzDjTzuj/+aSTBpYOakGTICEKaBEivBBgWhSjZR1LNaTzzpiU/jJ37iFzl7bp+HPeIhHD9xnOV6jZ1EBEWBMWDARIhxnJj1c9rUkHi+IoUFyARJhIgQnYLHPvxmXv7FH85v/tbvcXYthtpzwRN3Hu1yXXecnW6TAI6KWbhSJc7O5/xNmAv9HEcSTpKKeF4BYGMJASHRpolpmgCQxAsmIAAB4tkCEAAIwIB5TgICEAAgoPBsApkrzH+cBMyzCRBX/WsJECCekxDmhaAcu+bRn80LJcCAAPFsAgkQz59BAOLfShJX/Rso+dcTVwgQIP5lAgwCEAASgIkIur5HEkjcLwien1aEERGVViYevL/kZY+SaAOlT4Z+xYVrZ/xubfz0pfM8eXuboW7TD/Be7/AGfOlXfhzdvKGsjJ6IEAAWIHE/AeL5sxsiAGFDRKE1U6IjLYiGgSc8/la+/Eu/mW/6hu9huTRWR1KwAtUgMakEGcvcTxYBpI2qmFrSq5IN4ti1cPIGxrJgpDIJwqZ4oqNhgjGTWgthkWlGw2w+R7XSMqEUSKMQBFAKlIASEEIlIAIriDCLCDZKYbMPtjqxPYeXvnmbR53smLlRMKIA0IDAFI2smpjUoUXljgtrYmOHRb/gqY97EpIpJGEoCpzG4lkcYBnbNBKVSiZ0swXdbJM/+/O/5nd+749YzDd40INuYDbviRA4UARGgHCarutobUIyIJ4/g4wE4jlNLTl982le9XVegb/5o7/kwr2HtPkGh6VxbnmB2YnCqX5gVpbMh2TKjjs3FvxVH5yfb2AFARQHYJ6bbSwAIYEM2RrjOAIgiX+ZgOQ5GTDIgHn+BAgQVxgQzyJzhfmPFYAAAQLEVf9xhHkhKMeuefRn8wIJEBCAkASAFIC4TDwvGQQgQPxrSEISkrjq30gAAgQIECBAPH/i2QQIEP8yAQYBCAAJwEQEXd8jCSTuFwTPTxhqBusoyCse3A55zDBxbDJTBOdObvPb45KfObjEE+dzjraOs103+dD3fGs++ePelbKZJKLYuBeBQIDEsxiCK2zzvIwU2EIhwESIlgaJ2+64jx/8gZ/jS7/om/n93/8rVHsUc6ZmVCoosBsSGGMlBoTAIAIctDBFJho4C+t+g8VND2M522FNzySBTaHRkXROJgGGWiqkCBWmNoKTjY1tpho0GyHCYAEloAR0ghqoFIhCqNAHzDvoO5h3YqcLrtlIXvaWbW7pGyUbQlgVp8kCQZIY90GhQiTnh+TplwZ2Tl/HpbsvcHjuAtkG5gF2o0XBJJKxDBgLICm10loCojVjCl0359zZC/zu7/4RT3zy0zh+7DjXnDlN3wetTUQUhJCCdIKNAoQQIECAAHGFAHE/A2ABpbDOgWtObPJar/TyPPUpd/L0e85ztOi4EMnu6ojTERzvks21sTvu2ZjxVzNxqSyIBsIkYAlLWMISljDCXCFAiNYarTVeNAbMZTLIIK4Qz2SePwECxPMlc4UAAQIECBAgQIAAAQIECBAgQIAAAQIEiCsEBFf9xxLmhaAcu+bRn80LJEDgAAQCSYCQxLMIECBAAAbEFeJFJYmr/qMIECBAgACB+BcIECD+ZQIMAhAAEoCJCLq+RxJI3C8Inp/ATCFWtbA9HHJLu8SLCU6fX3JQt/nNjU1+fFhxT3SobFDGNR/1Ye/CB77/W7NzbE5TQ+rAgkhEAYkHMkbmBQqC1hJJQBIBY5tozfzu7/0pX/Il38pP/vhvsH8w0M96HAIntQZ2IiBCYBOIIAgLOTAiFVjCavRuRCssY4Fuuonh2ElWLUgbSORGySScBGA1agnCAgvVQkahjSN936P5gtEiHEiQAKVCDegEJZACFISDGR2zWulqYRaVY9Fz3UbwEtcvuL4OhI0kGpVRSQsBgUth0kjNAgF3riZuvWgOS8dmLLjriU9BwyHRVlBgjIJJQIQggEBEBNkmahSEKSGyjUhJ1xUgeMatd/Enf/JnXLq0y8Mf+RBOHNsipwY2wgTgNIEQQoAAAQIEWEIIIa4w93OIzh3RgmPHt3j4Yx7C057yVO657Sxozl52XFwPHD+5wbXridkyue34jD9fwMW+J1pQDFMA5jlI4oGEAOM00zTxIhGgBJnnIJ4pecEECBAvkAALECBAgAABAgQIECBAgAABAgQIECAQgACBg6v+4wnzQlCOXfPoz+YFEiAgAAECGRwAgAEDBgwYMM8mAED8SyRx1X8UAQIECBAgQIBAAOb5EyBA/MsEGAQgJIEMmIig63skgcT9guD5krCCMpnTw5IbPXBT16H5jD9i4CcP93lqX6ml59LBIZ/28R/AB33I2zDbqDTMvHa0NqJaKa1imecmiUC8QA5KFIyxzNTMMMDXf/138iVf8s08/en3YYsoDcvYlfBIkcBJAIEgTRDIgQiEsMEylpGEMpmywydvxDfcwgFBoSJPhJNigxIhkCAmSgQiUASjQbVHCsZhTZlvwWyDbIlCWEL9nKgFSgUFECDhAopkXgobFTY62KiFnc3GI6/d5MYFKI0RpmKZjIIt7JFZmePJ7JXkHy7B03cbF8dkY+MYl+6+h4N776KPxuhGqgIQEkIEohiyQVcq9oRkSkAUiABJZJvo+sr+wT5/9md/wR//0V/ymEc/kgfdfCPTMBEhZChRwALxLLbBARbCSAJAEiBAhIOOQtKwZijFmTNbvOIrP5a//qvHcc+dd5OLOfdoxd1H53jo8ZOcanMuNfG4mpyfz2mIirAB8cJJYDBmGkcAbCOJF0gAyXMyYMC8cAIEiOdPgAABAgQIECBAgAABAgQIECBAgAABAgQIECCu+s8hzAtBOXbNoz+bF0iAAAHiMhkogIEEzLMZABAAIEBAAcwLI4mr/rMJEMiAAQPiOQkQIP5lAgwCEJfJgIkIur5HEkjcLwien5QZAzbdsT1MnFk3Tp88zV+M+/zcvbdx67FTHM7mjLnHp37Ch/CJH/0eOBI76EqQa1FqoTEiOpB5fsQLJpLMBgIjbn3GvXzCx30OP/yDv0DLSpRC7QI7cUIoKKUwThOlFFDQnCiEJSwhEjAhUzCQyB1rwTA/xsYNj2S1OMFEoSIwBCBBOIgQViVl5AACFLQQmaJ2HdM4kcyZL44zkrgTqhWXClGQCiSggBrQCUpSCfoeZl3Sl2A+b1x3bMbNOz2yCSdYBKJhipISSdc6BidPz8of3m2evppYq2edQZ0m7nj8P1Cy0WUAgWwkCHOZBVFEZuN+diIFbZrAULvKNDYiClFm3HPXOX7yJ3+WqBs8+rGPhjARAiAUgAFwChAAtpG4TBIAkgCQRLaGS4ImlKAIdk5u8bqv/ur89d/+GU+75x7Wm5uc88Cli7vcvHEdmQtubWZvY8ahhMwV4oWShAy2GccRSdhGEi+QAAwkIP51BAgQV/3fIcwLQTl2zaM/mxdKQPBAtkAGzAsmQIAA8S+RxFX/2QQYZCABA+I5CQheNAIMAhCXyYCRRN/3SAKJ+wXB81MQxYFSdENyarbgXK751bN38OTNnkOOsRkL3vt93paP/Yh3I20yISgUVyRIi4iKNSEAhHkmc5lsAGwTIQBQYINzhBCHR2t++Zd+h0/6pM/jL//iiSw2T6BSaDKZSVCJKMCEU5Qo2ABCISxjGSGQEEY0xEixSfesSkecuJZ6+sEMsQCEcwIFl9kACBFAYoSwwEAthTYZS1CDnILaz6mzjqaEACiERACyIAK6AiWAntScrB0zdczVsV0rxxaNG0/M6Z30TipBeoIIAijZKNlY156/utD4s3MT9ybsHg0cNHO8X3Dx1qeyPn8vcwXhREqgIEwCCEBgExFIAoQTSilIxgmigippiFpJF37/9/+QO+++i1tuuZETJ3cQUAqIgm0QGAOAREgIAQKBbQCMoQRKE5qgmKQwTmZna8ErvfLL8bi/fSL33H5A9hucn45Yj6adOMHtFXbnMw5JQiYAEOIFE2AMNuM0IhsDknj+BDJgwACAeP4EiOckQIC46v8OYV4IyvFrH/PZPJMknocDECAAbGMDmAghgQQSSAACxLOJF5UkrvovoATMs4lnEyBeNAIMAhAACgMGRO07JIHE/YLg+ZJoSsYuIGGcRp5w4W5ub431bIe+9Lzbu7w5H/6h78p8s8MWEQVkLAOAwBgjBNiQCEuAkAWYkMhMShRQMGXSWjKbVc7et8+3ftsP8vVf/z3ce3aP+cY2LSEpSKIIEFe4gAwYBGAAhBBCFkIAWAlao+wZas+6bDK74SEM26cY2AQ3QiNyAMKAMAAW2IAgC0iFPgulBFMxl6WhTWwvZnSl0cVEjivqcEC/PqQfRyKh1kLfFapgjMbQbbIYK1sa2CxAE8c24brNoM9CyyALENCURCRTrTx5t/HHd+zz9L2B8yNcHM25FvRZ0d4lLj7lSXTV9DlhTbToCBIBQoCRxANJPJOQQCTIOIJUITC1Vp74+CfyhH94ItecOcNDH/og0okIprFBESpgjBRIxhgwAJKQhCSEkACDJSJEIEoUdrYqj3nkw3jaPzydO++5wHoxZzfhXq85vyOOup4yFSQQQVggni8DAQiRmUzjhAADkniBZCC5QoB4/gQIMM8mQIC46v8OYV4IyrFrHvPZPJMknpNAAALEFQYMAgnAgADxvAIQIF4UkrjqP5nMsxkQIJ5NXCH+ZQIMAhBXGDARQd93SAKJ+wXB/SQhCQDZGBij4ZLcc/Eiu2NjnBX2LxzwHu/4Rnzyx78vW8cWTE5mtSMMiMvEM4lnEpIAgUCAuEKYUCUTwJSAWV+5885dPuVTvpCf/dnfYrVuRBV2obkgmZARAAYAmRdOgEAGQAKYc9Q62vFTdDc9hFUskObQkpCRRRBIQgACAa0EUiAFVYWqQg0gDKWQEm215NrNOVvjIQe3PYXh1ifQnv4E2jOeSLvtaUy3PY286xnUS2c5tdlxZmOb9XpiMeuJkrgESByMI928Z7HRUbuJqJVsgjAHMecJe4Xfeup5Hn+U3DFM7I7BalnYnwpHhp0oXHj8P8C0ZOFGRpKqFCcIkHiRCFJgABmAlkktPffee57f+90/YtYveOmXegkiJpzCGXSl4Jx4fiTx3CQIAhE4RRuPKDHj2tMnedTDb+aP/uxvuG83ocw5532ONkWNbeZjhzqYnCCeLxksCK7ITKZxQoABSTx/BvFMBgSIF8w8JwECxFX/dwjzQlCOXfOYz+YFEiBAgHkOAgnAPJt4TgIEiBeFJF40BgDEVf9K4pkMCBDPJkCAAPEvE2AQgLhMiZ1EBN2sRxJI3K+o8PwEQdjUgP2DXQ5WDWLO0eqA13+tV+Qbvu5z2N4pGKhdZRpGggBxmQDxTOJZjBBXCIiAUNDaRMsR1UKb4I/+6M953/f9OP78Lx5PrRukRZRCS1NqBUxgnk28cAZBhhEgG5Sk5qzWweZDHsF06loGdTBBlYERAkIQQCCqg2KRpVIV9C50FIoCyQSJM+mr2SrJ4a1P5eIT/5bhnqexODxPvz5Pnc5Thnupq7voLt2B7ngiy8c9nn7duOnBJ1h1yYXWcxQzWgTn1sk9+2sOgVVXOGzJAR1/2Sq/eXbiV2894vH3BXceVe5cN1ZD0oaeqVWWbWC7Qrvt8Uy7dzIzoCRVCScIjBAvmAwIQFiAwDYISqkM40RoxrCe+KVf/GXWw8grvOLLEl3QlSCbAVFCIPFAkgAwYIFlhJAEBBj6KsKVEuaam0/ysJd+SX7hJ36dxRBsLCrnxktszU6x4Q1WuaREIMRzC4MBC4IrMpNpnBBgQBIvkAAMCBD/OgIEiP8VlCAAcdULJswLQdk58+jP5gUSAAgQD2CQkXgAAQLMswnEFTLIIIMMMsgggwwyEiCDDDLIIIMMMsgggwABiPtJ4qoXkQQIEAAgQIAAgOBFI8AgAHGZDJiIoOt7JGGezTKWMQZzmSQIoRIsD/fY271AuJJt5DVe9aX5xm/4HBbblaE15ILaxKyvpAFxmQUCsJEBhDGyQCAbME6T2SBM7SrLo4Ff+sXf4bM/86u44+5LbG4dY2oNJESQTKAGEuJ+4kUiYQQ2YCwzZUeWLY494rEczbYwgQByJGKCaKSMgYbIEK0GpiBEpaBSWRcYi6ky2xJa77G87y6mC/ewkUs2tKZva3pN9Ez0HlmQLFrSpXEkF++9k/2nPp5TpzYZtzfYrR0XgRWwWg3cfn6Pv71vyd/fs+Svbt3jT5+x4q/vXvHUS3Bvm3HXmFwsHdN6zTAGHgVjwtQo633GW5/GIidEklSCBAEI8UKIZ7EAGWGwEUYEIohSWMwX/PXf/B0XLx7w4i/2SDY2KqFKjcBOkLifJJ6DDAYBEGCBRaShBqOTpVfccMNpXu6xj+RPfud3WB4d0ToxrMSizqEXwkjCPCcLMFgQXJGZTOOEAAOSeIEkIAABAAICECBeOAECxP9M5jIZlDyLzBXiquclzAtBOXbNoz+bf5EBQAYMJAASDyCuMM9mABCA+ZdI/OtIgAABoDAikIQkJCEJSUhCEpKQhCQkIQlJ/P8hQIBAAOIKAQILEC8aAQYBiMtkwEQE/WyGAQOSeG4WICEFtjlY7nPp0kUyISJ5uZd7JJ/xGR/Jg285SZsSVCgRhAKnMUYSz48AAWCEkUBOsJGgJYwj/OAP/hxf/TXfwdmzR3T9jKk1ohaMQSLEZSIQz8mAeMFEgACbAJLG2pU4dTPdLQ/nQHOwoIjMRi+BAyEsYUEWcEAUEKKzALEsSYvGjKQeHrA8ewc6vEjniSojNaaaJCIIgoIdjHSM0TEq2ajgsxc4uO92Th7bYHPrJHeXDaaxMJvMUU48bWjcdlg5d9hxz5G4tA52B3NxGjlsDY+N5iRbwZPRFKxbjzH5pCezGC8hJalKIbEAhHgRSQgQJlSQQQEIQBhjgr//+ydx9z138zIv/VIc39mitUZEoBD3k8T9BCARCBAACCQBYixJiY4SQeeRRzz4BhYnt/mzv/07Vuskx4TWUFcppSADBmMuk8DG4rLgisxkGicEGJDE8ydAgEAA4jIHIBD/AgECxP8sBgEyCMCAAQADAvFM4qrnJMwLQTl2zaM/mxfKXGGezQBIAOL5MyAAwLwoJP6VBAgQAMiA+LeQxP8fAgQIABAAIECAeNEIMAhAXCYDJiLoZz3YIHE/lcBcIQQIY8b1wNHeJTIbJnjIQ67jsz79w3mZF38YkaJzRyFxmImeUCASJB5IgAyIywQIEAaM3WitIc34ii//Fr7t236A3UtrTEE1gQIOJEATdiB1CHOZBQgECMTzJwOIlAlEYJqSdQb1IS8B1zyIpecEQToppVJSiEpVpbfogYWTuY3C9E4WKToCF9OH6MeJ/fvuIg4vMm9LKKIJJBE2UgEKyGQkyASJ3CgZUMRqfchy94Bj193E0ewYY06MuWQ9waVxk4Ox42hM9pu5NDUO0oyZ0EwZE09BGQvOBtlwVJoP6Z72BOYH96GApFJIkLBAvHCSwEKAgABwAUEE2AYFaUgEDp78hFt5/N8/nld8pZfkxIlNWkJEIInnR1whCQAwCmMBEdQ0KXANptXIwx79CLLB3//Fk+hmHcvVAVjMuhnYIC4zzyu4IjOZxgkBBiTxggkQIABAgAABgHgm87wECBD/o8g8m4HkeQkEIK56TsK8EJRj1zz6s3mhBAgQABLYDRBS8IKJfy1J/OsIZEAA2CCJF5kMMiCuEv96AgwCEJfJgFGIru+RhCSQkMSEiQgkkJJwMg3J3t4u0zRSFdD2+Oqv/Axe5ZVeCkchAMtkCCNCCSRIPJAEMs9UQImU4EQRRFRaJsScL/qCr+frvu67qN0MOwgqSAAgAwCBJMA8iwBxmXghFEgBaiRQIhiVrOsJTj/i1Ti3eQbqDEdFZU5pwdodVocJQqKLoAtRgBIdoUQ1KQVqa5zoxersnawv3EsfEKWSBjwRNAgjOkIj4SCaUc5xSToVaMEo0wvG/RWr5REPefDDOBuFQzqWOYeh46itWbVk3SbGBjkZmlEDNxOTSUFMprjDnog20u54Erp4B70NAguMQEa8CMQzCYAMEwAWQgghIAAzsdiY88QnP51/+Ien8pqv/VocO9YhC5xECGOkQBKSAfGcBAhRkE0qMUYZRHR0XeExL/4I7rzzdv7sz/6Kra2TrNcjLlC7CgYwBIQCAAEChACwzTiOCDAgiX8bgxIwkACAeDYBAsT/LAIZMGBAgAABAgAEAIirnouMeIEox6559GfzIrINABgQknhRSeJFIYkXncDB/STxryNAXPVvJcAgAHGZQEpEMJv1mCvMFYWEhHBBDto0cXS0x/LokAhwLvn0z/gY3uZt3oi0kQJhkEACiQcyVwiwjQABqYQIsgEqtJbYcHAw8NVf/W18x3f+EMdOnGE9jESptIQI8R/KRjImKFSmCNrsNIsXfwUOj18L803czXDX41Khn0M3J2tlDDFKDCqsVRnCTAEuHelgo6t47yyX7nkGMyfhRihJJwoIgWmECsIUKlJiRGNECKmSSnqZSLN3uKKeOkOeupZlC3LqyAFaTpCQNrYhjRo4DWlIg4FmyMBqFK/xnU+knrudDpMhBIAAEP964vkxKSPBOA5sbmxy5x13cOvTn85LvcxLsbO1BSGMkQptMlggXggDgBMwBrCwzayvvNzLvjTPeNqtPOmJtzKfbzGOA13XU2sFAwgDmUlEYCC4IjOZxgkBBiTxbyYAAwIAxLMJECD+x5F54QQAiKuei4x4gSg7Zx712fwbSEISz00SkpCEJCQhCQBJvCgkIYkXLrhCPCcBwua5mBdEEra56l9LgEEA4jIZMBFB3/UgSMACAwWBRVGFNBcuXGC5PCIi6Aq8//u/Ax/ywe8BJKHATqQACcRzMGBzmQEhABAokmkyEZV0Ikwbzfd+74/xnd/9Y6R71qNJBBFYEIj/SAohAVRATBbj4hp4xEuyXJyEbgG1g66j9B0s5jCf4XmPZzNyPmOaL5jmC1o3Z6ozpjJnstgUrO+9nWnvHDOPBBNRhAMCkJOqGWbkxV7swbz4iz2cY9szzp49BypYwoDDlDbRORjHkUMHG7c8iiMW2DOUIBIsICGFXCCFXJALSmGLyAAqdgIjuuep1HtupbOxhAAQ4j9GylhgGwRRgnGaiKg8/enP4MKFA17hFV6C+XwGAqcppRARGHM/2zx/RgjZCAiEbbY2ex77Yo/ib//mcdx97wUiKsM4UqIQJQgJJABsg0RwRWYyjRMCDEji30w8gHhOAgSI/3FkXjgBAOKq5ySBBJJ4Pig7Zx792fwrSQKEJP4ltnlR2UYSEcELYhsQAJIA8ZwEmKv+89kgAQIQl8ngRBJ934PAAOIyZaAw6YmDw31WyxWlVIrgLd/89fiwD3s3trcK0zgRKkgGCQQgAMQDCRAgBAgQoBQKAQY1cOEHvu8n+aZv+j72jyasjpagUjGB1BEk/6EkZFAEJmlOpu1r4VEvxTQ7BqWiADtRGEqPawddj/oZmi3QbBPmW0R3As+3cb/AXaGsDjh4+tOYMTLzGmQyBIYCCDOtBt7lXd+UT/i49+NN3+Q1eb3XeWXmswV//3dPoLXEmFILbhPCZIjDtZnf/BhWG6ewK7gRGsls4AoO5AJZwQWyIgNN4AAqkDhHuPfp1LufTufEEgGAEP9WAsT9LEAGgULYgR2AUFSe9KRb2d09y6u+2qsgGQlsoxB2QxIvnAGQhCQQKIJxmjh2/BgPe8SD+Yu/+jsuXjwCJ5DUUlEEAkoEaQMQEraxzTROCDAgiX8z8UIIECD+x5F54QQAiKuek8KIKyTxXCg7Zx792fwbSeK5SeJ+trHNA0niBZEEgCQAJCGJ+9nGNmAkIQkEIJAxRogrzHMyyIC46j+GFIBBAOIyGWQUQT/reSABoiMiOTraY39/HxIk8xIv/gg+/VM+iBtuOIkZieiQApSgAACMMM9JAIgEIAAZcEUhphzpuhk/8iO/yGd/1leyHoLoeqbWiFIAEVQAguQ/kiWKBQFWwzbDznXko16GrNtQA9RACSHQDHsGVKCDmKOygeoGtWzCYgfN5pRFIS/cx/T0pzKPRniEEiRCaSRoHnnYw67jK77qM7jhhmvYmHUsNnpe7uVejL/92ydy2213A4FUMKZJTEqyVfKaRzKduB5TIEYKA0kgd8gBLthCKUghGachAQeFwG7E2acTdzyFPhtCCANC/FuJB7KEEBhskQ36bs44DmCI0vEXf/FnXLxwkdd57dciBFGElBACixdOgABDGmyIIFSJElx7/TVsb+/wR3/457Q2MU2NEoWudmADRogEQgKDbaZxQoABSfyryCCDeCbz/AkQIP7HkXnhBACIq56TZMSzSeIBCF4gAQEEEEAAAQQQQADBc7PN/SQhiX8t2wDYxjYAtnlOxjZgUAJGApSgRJGgBCUoQeYyJShB5qr/HAZMYAc4CApyAEEthcP9JQeXVvSaseg6Ft3Ax370e/Lgh11PhJjXDfrSEeIykYhEmAeSQQaZy8IgAySJmGymFvz8L/4hn/ZZX426bUq/IFtgGymRE6kRTPxHkkQokIQMGKKBXWlaIHpssA0Z2BVTUAhFQBRQwREQQSsDGcaxIMsGy9WanjXymtGViQoEUsE2y2HFi730Yzh2eoshJxyFqD39Zs9Lv8xLIQtF4AZyB1GIUqANjMsjbCMFREALUMVObEM2yAm7YSasRJGgBIwMslEUguB+omEn2PzbGDAgQIRFWGAhCn23QSZIIiIYp4HtxTX84Pf/NF/9Vd/McjnhDDIKUyYAtvmXBRZIIm3sxjSucVvxxm/wqrzpG78y5IRzYrVaMgxrADITSO4niWeREC+EEpSgBCUoQQmYKwwkV131AIQkJCGJF0yAAAECBIBtbLCNbWxjG9vYxjYAkpCEJP4lkgCwTWZiG9tIAkASkgAAYye2AQMJJJCAgQQSSMCAAQMGDEqu+g9gnotAPIttBIRhtVyyOlpTNIdWWS+P+PiP/WBe9dVeGpEUgkzIbGQ2RKA0SqM0SqM02GAIQ5CEQTaQBOBIms1f/s0T+Iqv/g5WQ0eWypAjkujqDCEiDJ6Qkv9ItsFJOsFQUoQqoQ63QE2oGWVQqEgdsoEBNKKYUEygETNCHZAa6nqizGEa6WOgsMZRSSqtJaSRhCJYD42cRLoxeaA5sYPdvUNamkB0LkhBZkMZOBOTWCIk1MzUgAZkAzdMAyUwgiZQAgYBGDmhTTgTEFhIwgYJLPFvYcQDCYFFEGDRJtMmE6oooKsiU/TdFt/7vT/KL/z8rzNm0qZGiYox/zIhCakAQUUUGrNSmJWejUXhnd/pzTh5cpsSwTgOHBzsM45rIsAIATaXCZBA/EvEFQYMGDBgwIB5Tuaq/wfM85AEgG2CB5DEsxkwAFhggQUWWGBxhfmPIokHksT9bPO8DBhIwDw3SUhCEhKAAQMGAIur/iMIELYxYEGSAEjifpJYrZaMUwNEGvrZnJMnTxFRQZWIip2gBBlZPD8yCEDm+QkMBLc+407uu+9eZh2QI6EGmgiMJxOADLL4jyaDJVoE1ZCReJqIaSRl8IQsABxGmrifAFmIQArSIhygxBkw75liDUoKiSgUEmGaYNbN+IPf+wP+4s8eR6eOrgRSx5/80d/x27/5OxBCAC0RSfERkYLoYVYBYRqRDaJANi6zwQabZ5FwS0jAwgkyME3QEjASlwkB4l9PyAEIMAC2QEaCsCiALIo6MEgJmjCwuX2C7RPHIYxkMhuWQckLZ2wDYIK0kSq4JzGEufUZ9zBOIy0bVjBNA8OwBMAWVxhJAGAwYF4ICxBgwIABAwbM8xJX/T8gXhgqz0UStrnqqv9IkrBN1IICCKMqWsJXf+238uCH3shLvuQjcE6EKiaIksgDzsLzZx7IAhkSyNH08443eaPX4ban3ca3fvP30c23yAxsowCFAVFKkGn+oxlhicRkGBu8PqSORwyMWAKEnWAwBgSAAcSzlUIZTUsxVdGdOMERlXmM1FyBBCrYgmyExOGlxqd+0hfyBm/4alx/wzXc+vQ7+bVf/wPO37dHicqIqRFEjhSbVUmy20A7m8gTToEBhGys5DkJMG4ggGYA7Iac5HpF0AiZdKMIjPkPowQMgCQgKcW0HIgygZLMpOsbH/tx78vrvO7LI5laO9qUgAEDIAnb/EukQiY4EqLyl3/193z9N34PFy/uo7IgKPSzjo2NDSQB5qqr/otQjl3z6M/muUhCEpIAAPF8CcD8R5HEv5Uk/nUECBBX/VsJMFcIMAiQkUTf9dxPEgClVFprjOOEIlAEFy7scuvTb+XVX/0V2NyYUYtoDYyBCVF40QgkkFAUmpNaxKu8yitx95138qd//GdsbG+TTqZpYjabMY4jmYkzUPAfKgBLJCbUaCnWriwe+kjGzRM4KigQEwjIhAgQCAABYAEVaIGpOJK+HTLd/hQW4xFdjGQDVJEqksFJ3/VcuLDHn/zx3/ALv/Db/MVfP55GME4TNjgCQjQNuGsc1QXD5oPgJV+SUraxjBKMqEDK3E8GAYEwplg4QSrgCbHET/tbFueewVymZVIiMELi30bm2cT9TALGadITmRNRgUzG9QEf8VHvy/t9wLvgHOnKjGlKFCAJDJIAkMQLIwLbSJDTxO7eIZ/3+d/A3/7dUyhlg6mJqJWtrS36vjDlhAkABAiRLZmmiReJAMy/jQAB4n8cmRdOAIC46jlJRjwn2wBIohy75tGfzQskAEA8XwIw/1Ek8W8liX8dAQLEVf9WAswVwjISIAMw62ZI4n62UQ2IoE1JRDBNjdl8zj333MfB3gGv8AovRemAECCCwovKgAUpUKmMbSSKkRqv8qqvwvlLu/zD4x9HIMCM00StlaKCVIHkP45AAoRtIkyjMiH6a29kOnEDSQcUQg0DQqAAhBBgABAwNVwrERU8EWF8uI8unKXEGgyOHiSEEZBARKXr52xsbjPb2GCaGi5BCjpD5kSqkTZLTlAe8erkgx6KFLgEZICNMAACxHMRFBecBgrWRPgInvRXLHbvpFcypQkCA2CE+HdxgACMlGBTSpBpIoLWRkqBD3j/d+JjP+7DIBuiYkOpBTQhAgziRSOCkIDGMDS+6Iu+hV/6xd/BKqQLUTq2tnbo55VsI5aQCgAySCIzmaYJ2/yLBGD+bQQIEP/jyLxwAgDEVc9JMuLZbPMAlGPXPPqzeYEEAIjnSwDmP4ok/q0k8a8jQIC46t9KgLlCIABjGUn0XQ+AJO6XmqjR0ZqYxolaK+M4YosnP+nJSPCyL/uSWAmYoIDMi0ZYQSLSjSgFWchJPyu87Mu9DHfeczdPe8rTUARXCGfgLCiS/zgCgQyRgoCJSgvQ5nHyhofjsgnqMCNMDRQgASCeTYBCUANSCKBUJDHeezcxHVIEpmImwoIoZAtQodFoTozIDBQVY2oaISjBkB3TzsOpL/N6tJ3jpBMQyoIcmAkk7uc0MmBAhWgiASwoE1pdojzuL9hYnqUKRomQQFwmxL+NuUIgQA07UYhsIAqE6frk7d/hzfj4T/hg+trhhK4UFMY0DEAghHjR2GDM0Wrg6772+/n+7/8ZVGcQBVRZbG4xW8wRDZOgIC3EFSGRmUzThCT+RQIw/zYCBIj/cWReOAEA4qrnJBnxAhH8CyRx1VXPjwzihZMEgCQkYSeSmC8W1K4HQSkFFTFO4tu+9Qf5nu/+MUr0CCOSF8QYY+5nwBhjICEhXOiiI5ycOLHBR3z4B/Dqr/EqZE5EEQJAoOA/mjEAxQEW6QA3Vufuw+MAFiK4zEYhXhBR0NSQwCVo2cH1D6bc8nCmskGTSDdEQ4J0oBKYAM8RG2SrRFRICHeMCsYSDKVjOd+he9RLMhy7BrceagUZ0oSNSWxjG9Jg40ycCQmyQAKMbHJ5BIdLCoATSVjCBCD+fcT9bAADIIlSCumRN3ijV+dDPvQ9WCx6MpNaCtYIXgMGKlhg8aJSBOs28v0/+NN8z/f+AtYCCjQ6ZvMFG5tbGGitIYlMrrrqvxLl2DWP/mxeKCECSTwPAZj/KJL4jyFA4AAHOMABBBBAAALEfz2DDEpQghKUoAQlKEEJSlCCEpSgBCUIkAHx307mOdhgIQeFQl97hBABBhGEKtiUgGRibCNUsIMoHUb87u/8MTfccA2PfYlHcbQe6KICDQkgwAUF2CNS4X4CAiiAJAoGjEJYgdOcOXGMV3rZl+Fv/vIfuOMZ99LP5jhHlA1nR0TFKYRxSZCxDTYSgHjRGNTImCCCmHpKBmEYh5Fyy42wOE1GR01QiLRB4jIBEkgggQMLrESCiCRiIo5t0I6OyAv7bNUJ2sgMAYmqGFwYtWCiYE10THQ5EUzMVBhjg73cJB72irSXelXc9ag0rICsgDAGAAssQIBAAQoEtEFEV5FGwoeUZ/wN8bR/oChpAQUQIINkQDx/AsSzmWcTNghhB05RinBrFESNGQcHe7zWa78MX/B5n8R1p3eIKEQJLGMECiAQBhlhxPNyiIYZZdbDiuKJDvMrv/D7fPlXfBtD9AxKppyY9x3HtneQEjEBkAhCgBABgpCY2kSbGi8aAQEEEEAAAQQQQAABBBBAAAEEIED8zyQggAACCCCAAAIQIK56PiyMyARbQAABBBCUY9c8+rN5oQSI50sA5j+KJP5jCBAQ/I8k/h3EFeJ/KgGS6LoOSUQE91MI20QEBqZpJJ1EQOYADvqywd/81eN40INv4kEPvpYaIFWkgp1IidOU0mPM82OBAAkkcT/bnDixwyu/6ivyN3/7N9xx+90UzZAhqrETCSRwmgSEEFdI4kUj5MAKZEAVS1BgGiba8WvwtQ/C2YOMlSDxggiDAAESwuCJNt+AjZP40iUO9i5Q+x5youoIpeltQg1pSc9AnwluDAHLWDB5m3bTSxAv9Zq4P4lCUAJLyIEykADMC9QalEKUwIyUtk/58z+GS7fTMyElAkAgAQbECyaeTdzPhgghQTqxk2wNIeQgc8lrvM7L8ZVf+bmcOrmFQkQUnpN4IAHiOdkmEEUiPRKlkFn4y798Ip/zuV/NuYuHLIc1dVaJUpjNd+hqBRIDFlcIQIAQIAlnkq1x1VX/VjaYZ5J4AMqxax792bxQAsTzJQDzH0US/zEECBD/I4l/B3GF+J9KgCS6rkMSkng2gUASEUG6ka1hQ60dtgA4Wg488UlP4WGPeAi3POgGhrERpSCSCIMqaZDM8yOeTVxhgSRamzh+YovXfu3X4K677uW2W+/ANo7ENhEinQDU0pHNSABCEi8SC1EAkANjHInVCMTKc3zDLZR+G3U9qYnAGPH8CEAGBSgAgMCIstimP3kd0zRndTQy5AQKUmYBdLmmMNBhWhQOuwWrcpzV1rWMj35lZi/9GnjrJK30qBhCADgBAwbEC2ZQ7cEGragXbkd/+gd0ZZ/qRiiRAAQAiH+LUJBOTEMCDLUE6WQx63j7d3pjvuCLPomdnTnYhAJJvDACxHNSBKQpmKThKDzxqXfzyZ/x5Tzl6fdS+jmKACWzxRb9bAs5AWMAcYUABAgBCuGWTFPjqqv+I0jiASjHrnn0Z/NCCRDPlwDMfxRJ/McQIED8jyReZJJ4TuIK8T+VAEl0XYckAGwjiSSRBAAYYzITgExRVFAZaB45f/4ST3jiU3mxF38k1153hggIARYAIf51JJCwE4DNrQUv93IvxdHRAU98whNJDARY2KbWyjSNlFKRhCReZBIAAhA4Gk0TZkL0tBHqiWvg1DU09QCEwOY5yEY8kwQSCBQBEeBKumdcbFNP3UA5di1Ze9atMbqQrhxhDmvHOjY4qsdYHbse3/yS6MVeFR76ErTFFgkQI1IhZbDBgIUQYBDPV0RFFrhRcp/8hz8n7n0Ci1hRWiIECAAbpOBfR4AIFTIbEQAmBDjZ3Oh43/d9Oz7oQ96D7e0eJ9TSA0YSL4wAcYUkbJMSWEhCEo97ym187Cd+AY970u249KAKDmb9gkW/QDIyWEYSzyIAAUKAJHJqTG1CXHXVv58kHoBy7JpHfzbPxTbPJrB4vgRg/qNI4j+GAAHifySBBJK4nyQkIQlJSEIStgGwzRUChBD/UwmQRNd1SEIS9zOJBA2ThggBME0jtStkE7UG6UQR3HffeX7rd36XV3+NV+PUiR2cSahiN0wiBS8qi8tK7UiLzImdYwte6RVflr4v/NZv/T5d3yMCCSSjKIABASCJF4UBZAJQiFTDJIFoWVEmtfT4hutxv4VUsBsPJJv7WQACCQGWwSLcEZqRVWTfo53jtOuup1z/UKaTD2V18kEMpx7KeO2jma5/SfKhLwePfknqgx9O27mR7LbAJrpApQLCGGRkkAEMwQsUBJIJr+ku3kX+7e/TpjvZGAeCAgqQAJAAC8SLzgGITBMFMhPcaDlQYuBTP/Wjec/3ehu2txeUUgkqtoki/iUCxBWSsM3kpO97xnHi9rvO8fGf9Pk86Qm3ISpRAywKHSePnQaZEkkijEHiWQQgQIgr3JLWGthcddW/lyQegHLsmkd/Ng9gm+ckQDxfAjD/USTxH0OAAPE/joTEs0hCEi86AQKDJP4nEiCJruuQhCTulwFpEyFsACMJENPYaG7YHUUdLSdKDS5ePOKv/upvePmXfWlOnTpGV4NpanRdj22enxSIZ0txmQ02SKJGBaDrK6/8yi/Hox/7aP7wD36fw+UhIZFpIiq2wAILMC8ygRzYIsMIEVmRCtUj62GJjp+Ck9eAK5kJ4lnEA0jIgQzQEEYIh3BNaAUZsheKLXLjeurJW9C1DyFufjTc+GL4zCPQqZthcZKxFFwKvWdY4AKeKgpjDDIyV8ggAeL5KSSaJVpeQk/8e+LOvwGfZ7MFSQUqQiAuEwLxIhIgAMyEIgEjJs5cs8O3fdtX8yZv9ppEJM6glg5kSoWWRuKFEiCukIRtJLNcLjl3YZ/P+Iyv4q///CmUFNHWgJjXjlnfU2pHhmluKAKJ5yQAAQJAgtaSNk0AiKuu+veRxANQjl3z6M/mhRIgni8BmP8okvjXE8+fuEL8jyKQeJFJQhKSkIQUCAHiv594TgJAQEh0XYckJPEsAbaRBIBlIkRaTFNSwoiKVIgQ2ZJSes6f3eXWp93Kiz32YZw8uaCWntZAMmBAgAABBgnxAOKZhAQmKQpaM1GC9JpHPPLBvNzLvzx33303d99zH1hkM1KAAwMokXgA8ZwEBgkQyAKEAbkQ2QFmpolVrqBu4jMPwt0GYMCAwRAUQIgEFZBABhrQMCAHpRWEKUBxpRVQbTQGHA0isMEkRMMkRQtCwaQVKoFaxQEgkAEjCQAESIAIhLmfAVCY1Jq4cI72D39Ot38rO1oCQfMMVACBkrCAAAE2SCAwIAAECDAIsLADCUoV6ZFSzau86svyxV/82bzMSz+a9EioEqooACbSSagAAsTzYwQS4QQBCoRRmku7B3zZV3wTv/obfwitMJOZe2Jee2iNMu8p/ZwUSEI8HxIgQICRRLZGmxrYSOK/j7lCXPW/hXhukngAyrFrHv3ZvFACxPMlAPPvIx5IEv86AQgAEM8mkADxb2dA/Mczkvm3EcaA+O8XgEEGAhBgJCMFXdchCSSMESJlJPEs5jJJ2CZTCMAJCFtkNvpuzu133Mltz7iVF3+Jx3L61DFsozABYDDCgDBCPJAAAUJYQgQYFEaYcDB64KYbbuBlX+6lseGJT3wy6/VAjYJtFMYh0gBCBLaRhG0kAcKAJAQgg0yxCAcgWmfmrZGlsTwcqZvXkqevwRZEgCAQGAiQErsDDEqQQQYZlCCDjCVSRjJC4AkJJAMJNCQjgdUwRggMlkEAwbOEQQIHIKRCOMGJbKIENpiJOl5Cj3sivu3v2WoXmXlkSaVpgQRBEgACwiCQhQAjUgKDCABMIyRACBEqjOPA5mbPu7zzW/DRH/P+POLht5DZEIEwEQAGhAgATAACQFwhQwAGDPQ2UwgbArh4/oAv+IKv5ud//rcZo1DqxMbRIY/Y2OH648e5tDoiNzdR6UlBcQPxvCRAgJBAGE+NbA0h/lvJIADxr2dA/MsM4pkEGMQziav+tQQAAsxlkngAyrFrHv3ZvFACxPMlAPOvJQlJSIEUSEISkoAABAgwL5wAcYUAAQIECCz+zZQgQAYZZJBBBhkFSCCBBGCQQQYZEM+fQTyTeUEk8fyJK8R/PwEGAYgrjJQg0XUVC5AxxgDi+ZKEFLg1sjXASKaUoK8zxnFJjcKtT7ubv/+7J/NSL/XinL7mOJlGTkoJWpoShcvECyBACEBJGMQVopI5cfz4Ji/3ci/Box71cB73D3/P2fvupetEYqAjW0EqtEyQscAYAREABgwIMJeJy4ypAmUwqcOG6fx56oNuZNo8hlpFGRCGfkKlkc0ggQyYKwIIQICQBDLIXGEMoMAAiPtJgHgAAQIJADAAIEQAgRDCZCTFSdhYAap0HDK/54m0P/srtvbvYx4DrSWtFpJCyEggDIAFpFEEptAsQIAgG6mGKbQRSgiRrJaHPOxh1/A5n/2JvN3bvynXXnuSiIZCSFCiIInnZoQQAGEIIAwF05HIyZBBq6J44ty9l/icT/tSfu6XfgfqNmNfmR/t8Uat502PX0tIPGHYQzvH6EYxFWElAsCAAQMC8UyBAEjcGq0l/+1kLpNBBhlkkEEGGWSQQQYZZJBBPJN4wQwyYJBBgLhCAALEVf9KSsCAQUYCZJBBphy75tGfzQslQDxfAjAvKklI4n5SAQQOIIAABAgQkDx/AgIQOAABAgQIECD+XWTAgAEDBgwYMBKAAQNGAjAAIEC8QOJfJInnT1wh/vsJMCBAXKYGGAXUvoIMgsRYRgpeEAlkcEsEIJBEm8xsXhmGkfn8GHfecZbf/J3f5JVe5eU5c/o42JQCmYkTQgLxfAkQRhjxnIJKyEgTfRUv9thH8gZv8HrcdtutPPFJT6GUHpWe9TigaJQO0oEIbIgQkgADAOI5yICZD2bZFSozWml0h5doy0Y+6EFEFvqsTKUiQTQjwAAYABAQgAABIPE8pAAECCSQQALxvBRcIcBgnikAkANbALgTYKoLmWZjeR/+3V8kds9xPJdMZY2otJiQK4UkBAgCEAAGRGbBUUCBnbRsJEZqVAVKsVru8UZv/Kp827d9JS/1Uo9iPi9kGxAgBBbPTRIAJgAQQgbZhA2eIBuUyiqTarO8sOSTP+Mr+Klf/33KxjEyYfvwkNcqG7zviZu4bnefs23gb+uaw9mCWetoxUhGNs/JIIEEBNhIJqdGa4n4byZzRQIGDBgwYMCAAQMGDBgwIECAeE4BGDDIgAEDCQAYMCBAgLjqXyKeRQkkkIABA0YCMGDKsWse/dm8UALE8yUA868hiSuCyyxAPH/J8ydAXCGeU/DvpuRfIonnT4BABsTzJf5Fknj+xBXiv595NgEJMpBIQdd1ILDE/aTgBZFEELg10kZA2tRSyGZKVMZpRVRxdDTw93//BB76kJu55sxJoggUlBL8m2UDhB3gwjRNHD+2zeu93mtwzTXX8OSnPZlLly4xm/UIk62BOkQAEAQCbJDEAxmwwJiiDqYGIaaWrBeBDkZiOeHrjzHNeqo3yKknXKAmNs8kQACAuJ8kXjTJFQIMGBBIgABzmQQIAKVBIkoHUZAAJVof0S0PyL/6E6Yn/SkxM6Elaw+UriPdqC6ERAAhIUAWCGwhCQQmgUaEKBEUJcHENWe2+LAPfy8+6RM/iJMnd1itl0RJJLChlA4MiGeRxLMoEFfIRoJAEIFr4SjBkRzcuceXfuF38hO/+kd4Volijq2PeONpxtvsnObaey8yG5PbdsRfeWB/c4dFLMhsFMA8HxIgIJAATLZGmxLx30zmCvOvJxCAeE4CzGUyYMBcYcCAAIEAxFX/kuBZZMCAeSBJPBPl2DWP/mxeKAHi+RKA+deQxBUCCxAvWPKCiSvEczL/bjJgwLwgkngg2zwnAeL5Ev8iSTx/4grxP4sAgxIwUtB1HQiQuJ8UvCCBKAQA2RoGDEhJqKAIIqC1kRod9959nic+4Yk8+EE386AH3cyUCYgiMP8GAiREQQoiCi0n+lnhpV76Mbz8K7w0UuOOO+5kebiiqIIFCBkkrjCXSQDCgAUGLAhDqNBkHBBNLMbGsHcW5oVy6gTWBo4OhXEAmYAA8ZwMCEm8KCxAIAQIEJcpAPFsAoQwkIBREYogBJqO2FxdIB//V/jv/4SN/oCSA5MGosLASHWlyyAAEJhncQgBYEzDNIIkMmltyfbGjNd7nVfhUz71w3jTN3tdulkHQCmBAUlIwjZGSDyLJGxjGwBhZCMZBBakYARGxH13X+TLPv+b+Olf+UNWpSD2ObNe89o54+1zi2uPDtgZR6zkKTuFv3WyXpxkNhUsY5nnSwIEBMKAyZa0loj/ZjJXmH89AwLECySeiwABAgwEV70ozLPI3E/iMkk8AOXYNY/+bF4oAeL5EoD5txFYvFBKXjADAsRzkEE8k/g3kQHzwkjifrZ5XgLE8yVeKEm8YOIK8T+LAIMSYUTQ9RUkkLifFLwgTgiJWgrTNGEbKUAGByAiKqFCKMDB+XO7/Nmf/SmnTh3nUY96JLaRBeKFMCCemzOIEHYjBGkjFUSQTk6dPsmrvuor86hHPZzd8xe47Rm3kQ4kA0YASkwiCUkAWALEZRYCrI6SJtSYWTStCR+hc4d0sxMM159GmpCSOgapBAQIEABgAEA8N0k8N9sAgBDPTTw/wtgJ0VBJaktajpS2h57+9/jv/pRFu48+D+gxlWSIxlBM32bUDIxJQQosQUDayJBuEEmpgqmR08BLvcSj+diPeX8+4P3fmYc+9BYsiGKkwEAE2IkkACQAAWAb20hCEmEjQAILjGnNtIQSwa3PuI1P/uQv5Td/5+84mgmViVNHu7wJJ3iHPMlDDtes+iNmZWK5EHfMe/6mmak7xmb2DKUxRRI8N4EEFrYAiAC3Rrbkv53MFebfLniBBCCeTYB4NnGFuOpfQTyLJJ4L5dg1j/5sXigB4jkFAAjAPJsB8fwlYMCAAIN4JvF8KXnhBIjnJECAeE4GGRDPKwABAgwIxL+TAPGcAgAEYJ7NSIEkJPH8JVcEVwQQgAABAgQIMP+1DAgwyAAogr7rMUYS5gqpAgKEESBAGFAEpJBFp47WGkZICQRG2IAMEShEeuJoNfIbv/kHnDhxipd8sUcCS2qZ4zQQIIBEEraRxLMlYMBIAkASABKAARMRyKKrlQfdfANv+IavyTXXbvP3f/W37O3uMuvnoEqSqIBIsJAKQYDB2ehDOA1qEICFwlCMSGI5Mdx7L7OdGbmzAS4og0iwBBHIjSBxJAggeA5KpAYU7mcbbECAkMAyyCBAAoEyCXWYQDYKE1HAoBS5HlnMBvLWvyb/9HfZPDpHF3sIA6Kpki6ECyFTPWFESxGqgCETJNJJKUEtwerggK6I93v/d+fTP/1DeIVXfClKLViJZCQDDckASOJ+RsgFECIoDmQhiw4jCytB0CbR3KgLeOKTb+fTPu3L+LM/fwJDD31dcfrwAm862+StfIwXP3sAZeBoc0XOBtZlzh39Bk8YRzzbZlIhYw0kQgAEIMA2WFhgCwnCJjPJZiTxorKNJP5lAQgQIECAAAECxLPIXGH+9QQIEBA8XwIwYJ5XAALEVf8aAiUSSEISz4Vy7JpHfzYvlADxnAQYxHMRL5gAAeKK4AoB4vlS8sIJEC86AeJ5GTBgAFDy7ydAPCcBBgGYZwsk/gUCBIgrBBgwYMCAAfNfTgACDAIwUtB1HQYkYa6QBBgwwoABAyCZguijMLixagORiTFCgLAMMkJIUKIgFdzgj/7wD8hsPPYxj0VlTUSHHUiJ3XCaiA4wzyZAgPiXZEuiViTo+55XeIWX4e3e/i1IT9xxx93s7y9xBkVBiQKABKYBSSmFNplSCoRAAAkyqcQ5UcsapiOWT306G9vHYOc4jjmtGmMQEIEllAVlAYEkQICAABfAPAcJAEkACCECuYALuFKZaJFEiMCkJqygZ0Zta+a5R//4v6L94W/TL++jxJIkEQICFCAgRBCoBVEL6QYF7EYosAtVFRJqSV73dV6Rr/vGz+cd3+EN2draYhgGaq30tdJyQhIQgHggC5CAQDLIWAaMZBrQCYIgEdLIvM74h795Kp/yqV/MX/zx37G52KCrK87sXeDNyzHeZdzh+t2BNi1panSdIII29txX5vydJ/Y3jzFEJTVREAC2EWAbSRiBhAgEBCYzyZb8a0jiRWPAgAEDBgwYMGAAUAIA5t9GgAAB5vkSL4QAAeKqfyWZF4Jy7JpHfzYvlADxnAQYxAMIEBCAAAECBAgQVwgIALAA8QIpeeEEiBedeA5KkEHmWWSuMGD+7QSI5yTAIB5AgJACECBAgAABBgQIECD+ZeK/lAAEGIUBIwVd14FBEkKAkEA8kBHPZFOAAJwTcwVuEw0QBSkgjATGKAJbNAtFZRgn/vqv/5b9vRWPeswj2drZIGmECqGKJExyhQCBAxAgkHmBDFEC2yAA0zLZ2Ox5rdd8ZV7+FV+GrsLFCxc5OhgY141ShCQyk4iCDSiwwSRgUIJMAiPJWEwfYrGG1X2XGCXi5Ba138ItkIUQODGCIqABCTSexYATDEIIQAIEQAhkIYQw0JBHsnagCq0AASoEgpzg4CLxD3/B0d/+Pv36LJsxMWnNpAouFAcCDCRGAglS0NyQglABBDmxszPj5V7uMXzYh74HH/lR78ONN5yh5Ug2owhQ0rJRSgGMEUKAAAEBCAhAAAiQjTAiwUklSKCRaBK//Tt/yad97lfyt3//VOaLTaZxn+PDJd5gY4e3Hrd42O6SHAfYqJSEGCdkqOsZ9/Y9fx0Tu9vbjFEIJioBGAG2eRYFQkAgIDCZSbbkP475F8k8i3gmA+YFC0CAAAECBIgrxAskAwACAAQIEBBcZgHiqn8lmReCcuyaR382L5QA8XyJZxIgIMACBAgQIECAQAIABBYgXiglL5wA8aIRz8kgAHOZDAIwV5h/HwHi+RLPJECAAAECBAgQIF4gGWSQQQYZZJCB4L+UAIQECCQjia7rAAgFWAgBCRhjwAAEVwQgkiGSzQY3ljlDSVbZwIFDILASY0AASAIFUpAp/v7vn8Df/+1TeNBDbuKGm05jJ5kiJEoYECLAPIBA5oVRiBAgYwwYOYDkhhtO8iqv+jK84iu8JFubW5w9dx8XLpyjDY2+28RN2MY0aikYIxkwAI6CCLZax2KAWittOGI6fw/l4p14cZzS99DNcIqQKErsBhY4gQQlOIGGFISCKwTimQIQdmCDMaihSDT11CIKCQbXpGvn6c8+iemvf5vylL+kn87SqZESjUITREJYIGMZyUgJSjIFFGQYhyUbG8GrvsqL8WEf9p6813u9DS/38o+l6yqiICqKRIKIQAoA7AQVhAABwgAIAFkEEEDYBCYwBbOaGqsODgb4iR/6Vb7ws76KO+87x7SY0+UR162XvHO9jrdcbnHN4REZI2NX0NiIyQx9Q30gd9yxOeMvNHCwtYkcFI+EwRgASUhCEkaAgABMAJlJtsQ2LypJSOJ5GWQQIEAGGWSQQQaZy2QQgLnCvFAOQIAAAQIEEs8iQIAAAQLEcxEgcIB4gOCqfwOBBJIQAkAIIYQox6559GfzQgkQz58AAQIECBAgQIAAAQIECBAgQPyLlLxwAsS/iQwYMM9m/uMIEM+fAAECBIgXTIAAAQKZK8wLFvyXEoC4TAaMJLquQw5CAQYBlgEQIEBcIaAAYTP0YmuV3Nx6DudwmI00JAYJMJK4LCBJFFBLzzQ1TOHuu87x+7//J1x/ww084hEPIXOgqgABGGTAgHgWmRdEITKT1hqhoCgICQCcZEtqBNddf4pXeZWX5bVf55U4deIkd95+O+fuPY9J+lklImnZsBMEQuACBEhEQik9a8yqA2nAB+cY77kTecV8a07rK9kSWyh6lD1SRRTkAgQisME2AJJAPICAACrQEVoQ2sDucBvJcYliIqZ9ePyfMf3Z71HuewaLPGIxrJCTkkIKFBAG3DANO0FGQCkdrSXroyV933id1305Pubj358Per934VGPfjg7O9uUKJgkCmSOAEjifpmm1gLmOQiAAIQAWQQGRFiExKiKc2Bamm/85h/nK7/xezjKiRmwuVpx4/qAdz5+I2+0PsbJcwd0MTKqwWJBv0rCwaqbKHViVMft23P+UgPLxYLIQmEEjA2SAJABgRE2oACbELTWaFPyryEJSdjmOciAAQPmX2ZedAEIECBAgACBeCYDBgwYMGBAPIsDECBAgABx1YvGAvFsCiODAHGFAAECyrFrHv3ZvFACxL9MgPgPpeSFEyD+TZSAgQTEfzwB4l8mQLzIZK4wL1jwX0oA4jIZMJLoagcISQBAYCXPnygOZDMVmA+NM+7Y7c26VprBNpA8i2CaJvq+B8CYUMEU7IGDg4Hf/70/ZbGxwUs+9hGQUEvBGNtcJoMMMv8SSdRaAbBNa4mURFRKqUQUnEl05sSJLV7j1V+Rt36rN+HBD76OS3v3cc89d7Ae1yxmHciIQC2wBVFRVJKOEdE7iKmhgHGa6PMC0+234rvvpI+GthZk9KgVVAs4gB47wAUpcBoMSCCBeBY5ESCM3CH1yB0lEnHEbLhAd9sT8B/9FnrcX9GtL1JY0o1L2BjoypISA9WNRMhJFKECiiRsyMYwLtnZnvGWb/k6fPbnfAIf8sHvyaMe8SAizGIxZ5oamSZKkDlSipAKAJIIBQhaSyTxvAwIxGVCgECBJZZO1suJL/2sb+K7v/vnOeg7prJiYzzikZm81/w6XmM1Y+feSxwH1rHG8wIZeEgiRZmBI8nsuGNjwV8xcLTYxBnIE6ggifsJQGCEJCAAE4LWGtmSfw1JSMI2z2YQgLkiAfEfJwDxAgnAvGACCxBXBFf9GwjEs0kmJCTxfFCOXfPoz+aFEiD+ZeI/nJIXToD4N5F5NvEfT0AA4oUTL5rgMvFM5gUL/ksJQFwmA0aIrusAASCEDMggnocMoUBOsphZmtMx52KZcN/TEJlgEkiQUIhaKomRhNMIEVGoRYBZrgb+5I/+nAsX9njEwx/Ezs4mCITAAhljwIAQz8k2ocA2D2RDKRVUcDbABJA2IoBCtont7Rkv8zKP5Y3f5PV46Zd5CXZ2Njk8OGC5PGIaElEJKkRhakY2VQ0zULokmNggKW2ghOHogLzzHnzXWTw13CWURGHSDdyAxDJCRCkQBUkIEICTaIANbqAReYnHferFp+O7nwSP+xPaE/6IuPR0tjlkYxjomCjFrHNglJHnpDcIjID0yNRGosCpE8d5scc8grd/xzfh4z/ug3mv93x7brnpGpJkmpKiILNRq4gCYEIdmWADGCwyDQiFwAEywgBAEAAYCIxoGIUBaCM84UlP5+M/80v5uV//U+gXVDeuXw287JS85dY1vPRhYfPeC2ypIQZaJ9bFdGvROxCF1puhNmDG3RsL/tIThxvbpAsoURTAAMhcIcACCQgkI8AtaS3515DE8xIoAQADAsR/nADECyQAA8kV4tkECBAQgAAAc9W/kkA8mzBgXgB084u9tXk+bGMDCFH4b6GJ588AQAEHIMD8qygBA+bfQhLPzTbPVsABCDBg/n3EFQYlkLxArvyXksEBGJTYEyC2NraRBIAkMhMX84IIkTnRenH8YOKxucWtG8lBwH4UPJphdcjQVhQVUoEwlxlkIyAQzgBGMiemoSFPvMxLP4IPfP934bVf8+XoZx12ggOKgAQENlcYSdgAAsy/LAEjCRC2kMRlNqVWjo6OeMYz7uHP/+Lv+ZM//hv+4e+ewq233cPROEERJYIugsgJSBxizAlHj+gge5LKWsHQzdHOcbj2enTmGqbtk3Sbp6HfpJUOs0HUGUSQmeBEbphGJAjwtKasLhEX76Kduw3O3sV48Sz9sEfX1vQ2CwJPyVTEVBpjMSA0CQZDLqmduO7akzzyUQ/mZV/2xXm5l30pHvWoh3Lq9DH6Usk2YpsMYZmQAZABAhD3MyCuMGADCFyQJqQEBC5AIhLogKAxktE43B/5tV/6fb7x23+Qxz/9yZTZCTYb3Lh7xOsMc179xBbXeUm/WrNYr6nZQNAC0oX5OuhGM5XCuGhQVwze5M9On+Db2yFnT9/AlKJoQpjnZiAtLMCBAMm0YWQYJmT+nQRqwAQE/+FcAPECyUADEghAgAEAAQILCEBActW/n2iAeQHQzS/21ub5sI0NUoCD/xaaeOECHPybKAED5t9CEg9km2cTIHAAARgw/z7iCoMSSF4gV/5LyeDAThTGngCxtbGNJAAkkZm4mBdEiMzG1MGJw4kXa9vcupHsCY76ihpMw5rlcIgbqAR2IgnbCJABm6AHT4Bwg7ZeU2LF6ZNbvPM7vxXv+35vx8ZmRzYBotYgPZGZSAXbSEIS6USIf6uIoLUGQERgJ2PC8nDNPXed44lPup0/+rM/58/+8m956tPuYP/SHrOuo5ZKiUpEYYwZ2UBpgkYqyQKUjlSwLpWp3yK2z+Dt0+T2Cbx9DVpsoNqRhgKoJTku8fIAjo5g9wLaP4sO7ybW55hNRkyEkppQXFAJGmCCcRoYp5FpnJjPFzz0IQ/hZV7iJl7xFV+Wl3yJR3PjDafZ3J5Tqyi1kE0ooUZgTNqoFhKDuUw8J/OcbGEEmdQqMhOp4IQIgAbZaAiVjnvO7vHN3/aD/NhP/wra3YduIpu54WDkTcoJ3uRwwfawx7wOrGdm6CFJuhH6EfoV1KxgmBC50XC3Zs0mf3byON+eh5w9dQMtg9CEAGGeW7MAMAFAyLRhZFxP/PsJ1IAJCP7DuQDiBZKBxvMnQGAB4qr/OKIB5gVAN7/YW5vnYhsAG6QAB/8tNPGCCRA4+DdRAgbMv4UkHsg2zyZA4OA/jrjCoASSF8iV/1IyOLAThYEGiI3FJqHgfrZxMS+QhTOZuuTEcuDFxm1u3RQHpXDYFzSZwAzjwLBc0QIkA5CZ2CYQtglXImAaG+FCIWjrA1quaW3Fa7zGK/BlX/lZXHvtNuOwQg7Sa7puhh2IwDTshiWC4F9kAeIKg4xtACICgMwEF6KI5hGlWcznJMFyNfGMp97Br//W7/Lbf/CnPO7xz+DOu84zDtDHnG6jMusnZh7pozCoYzmJ8IIsxjYTZkwzOKmaEf2MSUEzCCCNWhKekAaiJJIIiRKwmBrSRMuRNIxNrNYTY1vRac0N11zDiz3qYbziK74sr/aar8BLvPRjOLYxx5jVMJINutKBITNRbSghJGgmSiUxY+EyGcAI83w5sI0FKmAbT0moUAOmaSBKMLSJOltw910HfMyHfzp/+Ed/yXx7m7mF2OfRu2ve/MQZXrFVdu6+yI4arQWrWbDqhAX9KPoxmA8DR4sCmLqGcTNpszVuW/zR6R2+zUvOnrwOmigkFgjzPBw0jAkESKYNI+N6QoD59xCoARMQ/IdzAcQLJAON5y8AwALEVf9xRAPMC4BufrG3Ns/FNgC2kAQO/lsoeaEc/JspAQPm30ISD2SbZwueTWDx7yeuMCiB5AVy5b+UDA7sRGGgAWJjvokkJAFgG8I8XwYjbBjKmpOrgcdOWzxjs3BYeo46QWtUBelgWB2xngaaG0IgsA0ANk4DIAqFQo3CuFqR04ScrIcDbrz5NB/8oe/Jm77Ja3FsZ0YU4QQZQkHLiVKEDSBeOIHF/YyRjCQyk4jANrZRVkovmieqTLbG1ExXK10JrMKAuPPOczz1qc/gSU96Kk/9u9t5xu23cc/5e9g92mdv7xANHZ02yAkmQ0qEjDQgGqNHQLQIxggmTKSomHCjuNGpkhSWwCix6FYsSse8zJhvbXPs9DFuvvE0j3rojbz0S70YL/Hox3DzddfS96JpYt2WNM/JNLVW0omAaZqoNQhAiEhIG0UlnbQQiMtkQAmAAJlnM9hcti7gNPNaUDYCozRO2N8f+Klf+m2+4mu+k3vv3WVr0UMesTM1Hj4MvNXG9bz0kdnaP4KNnhgP6dbGgBGiIAdqUBg5WhQU0K9MmzVcRlrb5g+vO8a36YhzJ6+FCQpJAwKDeA5OAZAKAApmHEfG9cS/n0ANmIDgP17wAjlABgwkzxY8BwdX/ccSDTAvAJXnYpv7Sfw3E8+XAcTzEmD+o0jiRSWJZzMAtgGBAIQkAGzAAOL/KtvYRhIAtgGwxfMjQBQkrlBCSSiFTGMnJQxphOlrR8rkALaRQBJ2gkTpxDQ1ImCcBpyBuqDEDGejq1vcfd8BX/TF38Gf/fnjePd3e3Ne6qUfSY2CmUCJMCLA5n4WL4BBgLlM4rLMRBIAtpFElMY4JQqYUpCVWivNpjVjTyC46boTPOiGk7zOq78MtIndwxXnzl/i3nvPcv7cBe4+f5777jvPwflLXLh0yNHKHK2WLI+WTOsVrEdyaIzZWGNaQFHQlaB0ot+cs7m9zbH5Jie2Fxw/vsGxM6e44dQJzpw6yenrznD62jOc2Npko68oBIicJlaTyTSoJ8KYhm2wKSXIkhiTGQhjBQjSjZAIDOaZzPMj80wNMDUKLY2nCbKRFHDwD/9wK9/7Az/NL/zm73P2aEW/01PXe5xpI6/n5LW2j3NyWLIxrOlkxqMJSqMVwAIbCZKGBVNATWMnUwRlMjHCVEQSWEEKgvsZ2zwvARDmMgnE/xbmBVICAAIKz2Jx1X8rKv+TWfzrCDD/ESTx72PAgAEhgQQ2Vwiw+L9KEsbY5oFkni8BxkBgwGokjVQBAntEISRwQqmFRZ0TqqyGFbYBY5uIILMhBc2JCqQMzZQiShF4RqOyHJKf/4Xf5W//5km87du+Eu/4Dm/DNWeO0XKkRJCtIRXuJ4PFC2AQz2RsLpOEbSQBkAZUMAAmCqQHkAAIiUC0TNJBIkSwsbnJg3e2ueVB1xIYomNYj+TYmKaBYUqGcWIYRtowsp4mSktoyUDSBEUiEPQddd6zmPds1TmzrtD1FRFEAEWEKk5jkkkQCVYyRQOJCIFFyISEHMiQE5TocSYSl6UTSThMA4oNCAALMJcZsHg2J1aCTE2IBDIptePCxSN+4id/mR//iV/hyc+4i8zCVhGby0s8dj3xGvNreZnS2J4Gtg6SOgSeGjUEzUylI9KEjc1lCpDAmRSbAExAikJgAitAASSyQQZABotnCQkMmMsEYP6XMC+cwALEC2au+i9F5f+U5EVnwEACwXOzDYAk/i2kQOIy2wDYBsSzKMHB8yUDBgdXmMuUXCHA/M9mACRhmxfGCCMik1pN88RlBgMWVyREBG6NKGI+66khDldLWjYiAtvYQhIhcVmaUGDMlIki6PpCa8Yu3Hb3fXzJl/0wv/Gbf83HfMz78hqv9jJMuSZUkAMzQTQQuBUiOmxjJiSAAMA2qgVnIsA2tnkOgsBgLrMBAgySAEhAEmAKJhUIkc0khcQooXQdXa30zNgAnIkBSDICIYIrBITBCAPCCAOQiCSoStKJM3FMKAQ2GBKDIQhknsnYIAVgEFfYCJABCQQpLpNgclAQikSYTFNKxSkSCDfkjskTGSMKoakwzwnPFvzJnzyeL/qK7+DP/+bxLPvCVnTMWVL3z/GK3Zy33LqZl7yn0fuAsSRYyFAR6WRSBRlkhJFBCgwkSXHQwkQTACkx1UARNIQnkEUCMiAwz8k2AEIAQCAVpIZt/m2CKxIQEPz3Mlf917FA5gWh8lwkYZv/28x/H3OFwMELZAHifyvbSLzIZECQMgBKIERIhIQQABYIYxIn2FBrZXNjg+XqiGEciFKQBIBtAEoESoGNFAhhQFExCTbdsU3+8q+fwId/+Gfzdm/zJrzf+701N1x3mtSIHIiCHJRSsRswERFAYBtJAHhqRATGSAJAEgC2+bcoMmCMEAKEbZAhQFyhELaBQIAwkpBBAALZYJBMYBKQhWQQhILM5AURLyKBATAAYS4TIAXGtJaUUoiA1iZQgBvQWHui7ztiAg8QCu66sM93/OCP8H0/8gucvXRIrWbGiuP7Kx56MPLyW6d5xc1tzuzt0XMEFqVBSVEayOAAZCDAXGYJbAyEAUQAkWaqRpjsxDImkoZkZJEBMv9qtpHEv54BAwbMVVc9AJXnQxIAIGz+75F5Udnm+ZHEC2Ob52Y3QEDwbOIK83+PkIRtXhDbAMiATYYwQWlGGAOhRIANwkAihAUhAdCViudzJDGOIwiQkARAYkJCEQiwTShAgAvGTCm6+TaHy+S7v++n+a3f/X3e7m3egDd4g9fgQQ+6kdmsQw2igBSAsIWdSCIziQgAbPNAtnlR2OZ+kng2AyBBALYhAAyYB4oQALYBkI0ADGCwAMBggQBkAmODJP6jGBDPyTZmwk4iKtmMAiJES0MGIdNyYpqgjoV77znPr/zun/N9P/6zPP7xz6DVjtnM1PGAa1fJy2TH68+u4dFjsLjrEtEtWS3WdKs5tYlqAyILEEYIGcCkRBgsLnNChikJSpMkKiYLDG40N1JGAAgw/3XMZeKq/4eEkHgetrFN5V8gCZv/WywQgAFx1X88SfxrpIxsIoMhwAbSEIIpCQVYCNOcBMKAuKK1Ro1KzIKiwmoYsBOFkERmYhIiSAMSlxkIACF6ap80rShdz213nOXrv/mH+eVf+yPe+A1fnTd549fiEQ+/mcxGThMKIYTEZREBQGZSSsE2/1HSARgbLEACQAhIHsgpABCXWWAbBLZAEA6MAfMsFsZIIAkA29gmIrDNv4mAFJfJAJQipglsA+J+kmkWuLLZdZw7f8Bv/cYf8OM//cv83T/cxrnDA46XQjcdMtu/xC2zDV5+doqXV8cjzq/YXB+RZWQdwdRt0TlB0AKyQgpkEQYZsJDFA0miCcJAiJQIQQvjTJqSDGOMMCDAXHXVfzoB5gWh8v+SAAMBJP+5BAgAMM/LgEEGB//XSQLANgCSsI2B4JkkUrB2o4QgG2KGEFaSORKqgAAjiYgAoERh1s8QYj2sadkgAkk4jUkAFALAaSCQhGIAi/nGnHG1pnaVaRp50pPu5elP+Ul+6id/iXd6hzfkbd/2zbnuutNMbQACbEImswGi6zqmqSECCZCxDYAkbPOvlRgDiMuEkAQGLJ4fATZYgMA2iMsSAPEcBHIC4rnZ5gWReaGCwIAB2zhgGkZm/Yw2NRQiQkyTsUydmaP9id//zT/iO7/nx/jrv7+NwyEZVdlczFkcHHDt8ohX3bmGl5vvcN2lNWdWl5h7yXpzZMLUac72bkUxkiFaNRlCNjRjQAmyECAJbDBYIIOAFiCJktAIlpgmUVNYBhsRGPOikIQkJPHvYkAAwRUGzFX/r1H5F9gGxP85FshA8IIZMP92wXMKnoOS56AEAAQWL5wA8T+bsY0kAGzz3GxzP0ukTTdCIi4xEGlA2MYpQlymEEJY0DIpCEnYBmDez1CI9bgmnSChEOlEAgkgIACMBExGiByT+XyDcRhwToTElHD33Xt83ud+Az/xY7/Mu77HO/Cmb/56XHPqGEhMnlAArRHRgxMENmABgIxtcPD8GWTuZxtJXGYQzyQjDOaZBIhnMzaEhQWkARAviJGMDEj86wXPjzCRYAAJBC6FpkTR0SxSRjmSE8xncw4Oj/jd3/97vv27fojf/NXfolucwP0WXYqTecjpS0c8coLXPXELj1oHx+7bpc81VSPTApbzoLQgJ7MxNVoXJAZEpKkJ6SBtqrlMBgEgjJGTkkFgpgA1mDsYa3Bfl7QJNkdx5AQZkQCI58NgGwBJANjGNpL4txNYIAMGBIj/Guaq/zlsAyAJ3fxib21eIGEDDv5vMogXwIABA2AbAEkASOKFExAAYLABGTDPZp4/AYCD5yHzL7L4LyWDAztRGGiAmM/mhAovjG0uM6gUJkPVQBxdZJtgcewUB1k5qh12UALsiVChGSABsE1BSAJAXDG2kfU4ME0TACbB5n6SAAEQFhgkk9mICGxjN1qbaGPSR8c4DLRc8bBHPpg3e5NX5vVe/7V50IOuZ3NjDk5wIAJnEiGEsA1KEOAKABgAMAiwQVxmDAjxgpj7WeI5WACEDYDFs1iAuUI8i2yuEJKwDYAkMhNJPJAkbAMggwAQRmBAIEAGGyDIIiY1TBIpCgbBOCVn77vIX/7Z3/MzP/2r/O6fPI69YWKz70AiWuP4uOQVx8bLz2Y8quu4Ya+xOErIkak2lAkBSSMsHIGaKCmawDLFphgmiSZTLQQI8Sw22IQhDOsSVJvtBo+76RTfsLPmr1ZmZ/N6ztUJOSlcIZ6THADIAUBEME4TwzCQmUjiX0+AeQ4y/3XMFQKLq/5rSYkw97PNA1D5f01gHkCAuUwGzHOTxL9MgMACwDYAWAAgAwbM8yeweL4s/mcSz8NGITITSbwwJsFgDBITHZfaSHikRUVpWgghCoExCDCXScKAAEkAZCYRlfmsMMSaYVhhG3GFJADAAOAEwAZJZCaSkAq1FoSY0tCLcPCkpz6Dp3393fzkz/0+r/YaL8trv9rL8XIv+WKcPnMcO3E2jIEACqFKegJNAAhhGyQkkWmEQGAJDAIwIJ6LuJ/MczEAFs9D5tnMA4j72eZ+tpEEgCRsk5mUUgCBhUiwQQInEhhjhBVkJKWC20S4URVEBG0QT3r6Hfza7/05v/Hrf8wTH3crh8sJanBsJmbjyLH1xINz4KV2tnjMTsfNw0S/PqJ5ZLXR0QLmhwkCDEEBQAnIZIiwwQCiCQRUi8skDMiAAYNSTCQdQm6ECy0LezNzfr3C2mKpxqCJRQaSSIwAGSxIoAAyz2Kbfz/zPCz+64ir/hsJhLDN80HlhbC56j+IbSTxf5eRBJh/C0kkJkkyxIhp08hsnGgdZBEI0kkBZADz/NhGPJNNiWBjvkCC9XpFZiKJ5yYJ29xPEgC2AVG7Cg7spLWKEaS4/bbz/OgP/yq/8nO/y4s9+iG83hu8Cq/+mq/IQ265CcWEnIzjmkKPKKAR2yCBBIDTSIDANgKEAED8t7MNgCQk8UApyExKBImJEE4jRCoZNDCMA9v9nAVz9veO+Lu/fzq/+Bu/z2/+9p9zz50XGJtZ5ZpYBL1XnDw85GGrLV6hbPCS845TU2OxbGyuVjQPmApVWImLURP/YWQkkYYiiGZW85571Li4mhj7oCAEGDAvGklcddW/l20AbPNcqLwAtrlCXPWcbCOJq54fAwbEA9lGEi+MZRJjRBMMCUdpaogUpEyxAZCEANs8P05TIkiZzKRIbMwWdFFYrZe01phaIyKQhG1sLrONJO4nCRCQ2MYWpXSU0jHlAS0Dt8runvidP3gSv/G7f8u11/4Qr/Oar8A7vP2b8Qqv+FIsNs00TeS0RtoEJcgoTGsTsokogACwjTERgW3+u0lCErYBsA2IiEBdI6dGtgYUchKldCCjmOjKgoW2uXhuyc/88m/yEz/9C/z27/0RbWObjgU79NS2ZlEH4uiIU1rzSptbvOH8JLfsrugv7mEPzNucfpoYQ2QEgwy9wQGY/yiBQEJOsFFrHGz13FGS/SaaOqYQRYZIIMD8q0jiqqv+rWzzfFB5Lra56vmThG3+LSTx/4cAsI1tHsg2zym5nwxItJakxYhYjcmxrUJaYJAENrZBIIn7CcBcJgnbIIgIbMhsRASLxYJxHIlxJDNJmweSBIAkbHOFyZwAgQqOQA5qPUbFtDbRmil9pbTKpUsrfuwnfpmf/8Xf4NEPfxhv8Aavwcu9wovxkIfcwLHjou87nImbKVFIjFMYAFEkwGQmkvifwDa2iQgAsGit0caJ2nUowE6shqKyt3/I2QsH/P3jns6f//Hf89u/9nvcfee9jCTbJ65jaAOhFdn2ONFWvNgl83LdDg/aPsm1Fpt791LGhkuHc0abkimCsIihIgUlG4oJR+PfwjaXmcsEGFMtDDSMJC5tddyuJWtmmErLJDCSwFx11X8J22DzAlC56kUiiX8N22Dz/4J5JgFgG0nY5n62kcRzMvcTEIYqwEIOlIVhgEgRAIIA7MQSRogXIERmIoQkbCMFkgERfVBKZRwGptbAIBnb3M82D6QwhMEJDpJAMcPZKF1AhdaSoFBiRlRhxF//3dP5+8c9g9Ond3jow27mpV/60TzmsY/gkY98MNffcJqtzQAlUoCDcRxRFKKAJF44AwaCZxNYPAcZMP9ekgBorSEFUlC6DgPDZC5dPOL22+/iCU+4lb/+q8fxD497Knc84272D1aUWpjNKhs04nCXa3NiOyZObVces32MV6XwsHMT5eIlptLg2JxVN6HBxBRkBGsaOOlICoFJmhv/kVKmpJFEFtMonOvgjmHNpA2UFRR0CSrCBot/FUnY5qqr/gNReQFsI4mr/m1sgw2AJP5vMwASmH8HG6WIgEIBF3IybRiJfoYQuCFBSlgg83zZRhIAtgEAYRsbQNTSUeaVaZporTEMK7CRxPMywpgGAqsgYGKJnIR7RKHUjq4UlA17xjiuWWzNcIPzFwbOnXsyf/2XT2Fjs+PMtcd45KNu4cUe/TBe/LGP4WEPexAnTm+xmM+oEonJTFpr2EYSknhRJfczWCgMAAbxorHN/WSIUogIulKw4fBoxW13nuMf/uEfeNzjn8Tf/8NTuOOOs5w/u8d63ZALXRGaQ4sVniY2JvPgKh692OJR0XPtunH64sjOwREEjD2MEcQ+bLWCck0aIgqr2milkSQlG+EJR6Is/EfJItwMNZgKKIKLkdx3uAQfQw6koDQgIA2Iq67670blBZAEGBD/sQQYAJRA8m8X4OA/jnkWBxC8IGbi+RMAkkDmfhJA8pzEc7PN/z4BgC0QL4CwBZjnx4CBsFGK5gQ1Mo9YL+dsdAU7QOAokEkoAPOvE0g8iwRdV6jVSGJoE61NCKES2MY2QuAGCAAhMIRBUZCSYkMa24AIFfpuhiKxTTTIZsapsXc4sPeMQ5701Nv46Z/+LRablevPnORRj3gIL/mSL85LvOSjePjDH8w1151gPpshEgOtNXI0IABskyHCSUSgNG5JiQpRAGMSkzRBCjJBrgSCZkSjyJiGlSRGEcxU6FyoKlBFGtZT4957LvEPf/8U/vIv/p6/+su/4e8f/3fcvbpIJvRlk4w5XZtBNyPGZGu4l1PDPscFj97a5pFbWzzSHdfuJ8f2DunWDbVkLLCukARlgkJiA+oIJQ5TETUrSAiQKjUN5gWTeL5sSHAKhyCSpkSe8LzHHpAbu1s9T2zBhdxhry90ZeBMTgTJlB0AxeZ+MhTEFYEAA2ljm6uu+vdIzAtA5ar/YAbMA0niKgPmOQkwL4iBzGQ1rlnkJgTYxgZJYPMfRRKLxYI+k2EaGceR1hoJYAATEUBgN9IgCYnLbCMbAIkrDFEMCEmAiSh0tdI8ktlQnRHRMY0Dt915H7feeje/8Mu/Q9dXTp8+xUMecguPftQjeNiDr+dhD3sIt9x8E1tbM2azQt8VIkQXPRJkNlKgruIo0CYAMCBRMghE0pDWFBVKBIWgpZkyoRWmoTFMI2dzybkLl7j7aXdw32338oSn3MbjnvBEnn773Zy7cMR6ErXv6OY9/fxaIkfKmGxOZnN9RDeOnHbHLf0mjzpxhgd1C65bjxw/f8TWwRKNyahkGUAIAdFMGMJCNhZYAgwYpUkBEhjEv4cAIwkQIhAGV/aKWbRgluKOrQ2eOB6xViUFxuAEhBAgcAIGAASIZzEYI4mrrvpPROWq/3S2kcT/T+bZzPMKrkgeSBIAEqxWS4ZxoJ/PAfGfpTUjBbM6o6gytYnWGplJ2tiJ3QBxP0nYxjYgxAOoYXOZBBJIgSSK5thJppGCzDltGqAHFEytcd/5FXff+3j+5E+fRDAwn/WcOL7DiRPHOH5ym+uuO8M1p05xfHuT7WM7LDbnbG5tMV/MiRqUEFVBCSEg0rSWjK2xHhvD0RFH+4csD1YcHa5ZHg3cdWmXixcucvb8ec7t73N+74C93T3WyzXFBVWIWiibPRsyLQd6V7b3BjYZOQ3c1MyDQ1w/77g2Fhz3go39RhkPqdOSLhstzdgDFGoapRFChpZG5rIUgLGgmMuEkPn3ExCCTAKhBAPKYHMFUeBoNuOs4dzFI9qJU8hGbqQ6RADiCvECCYS46qp/L9u8EFSuuuo/lfmXmedmG0mAaNPEcnVEP5tBCElkJpL4jyQJ2wDUUqilkJmM08TYJjKNDZIAAcJOJBES2GAuk8A297N5ltYmIgpSEAERhSiVUjrsJDGoUesMDNmMizhaTxyevchd5y4xTQ0MJYKuiNJVpKDrO2rXIYmIHklIBpmwoSXZknGaaNNAm0acJhvkBI0JWiKDisgaZDWxEVSPdFNjc4CNw2Bjgu2u4wYnD2pzTm3tcGJeONFGdrRiZ5rojy7RHa7ojhpV4EhSyRhikgAjGzAOCENYWFwmrggEGIDgP44FBKiZMNggoGvJqojzxxY8ZVhzkKKVgpwUEuhJBRLIxgCIq676b0Tlqv8wkvi3ss3/XQYADATPZsAA2MY2AJIAkACCKGa9XjFOI7WfYZvMpJSCbe4niX8PSUjCNveLCPquo6uVsY0Mo2mtASAJ2whAwgZnIon7SQLANvcrJQABAkzmRLogVUoEZIOShAJh1IvBQdcHtslMekNmkq2RUWhpMIxr49UKY6qXIGiAJaRCGNQAN6aStBAZDYrRTDhgNkBtiT0hj2ytJxYT7JTKtd2MG0vPg2LODbOenYRjntgh0eER02EjKtCN2BNDMVM3wTworcCUCBDQNSCCEMhCCQJagMxlYUAggyX+I9jmfimDjCSUAoQlhoAWhfPzOU+9eImjjQVDJsVJxEh6hlUoTmReIGEMpI0isI1tAGwjiauuelFJwjaSuJ9tAGxTueo/hCSuemEMCEiem22emyRAgIkiWmus12uidhgopWCbB7KNEP9WrTUiAkkA2MY2kpBgXnrms8o4TayHgWGYiBAGMhPSANjGNhGBbZ5bZiIFEWAnYCIKWGSaiIpIJGEnmabTBrbBRkUohGTANDdaJpmJJOwEzGAAo5yobaAfGt04oakhNVokGQk5MsvGAqjRcTwrx6ls1MqJbs4NzLh2Xjg9CzZCbDQR+wPdsKRzMsYlXJI5pgxBW4IS5MC1Z9wYWc7MejB17GEy4UY/gUhSYKBhkAiL+6UgADAg/r1sc5nBMhkgJwkEARZTwNgVWj/naWmeMZrl1hxJyEnJBCAtiowFcgGS52ZA5qqr/sNI4oEkkZkAVP7bmH8f8X+FbcCA+N9FgHk2AwDiX888N9sgLjNmPayYLRagIEqhTQ0w/1FKKQDY5n6SuMJMU0MBtVTKvNB3jWkayUzcEisBAHM/CWyuMEgCCQmwEYCEMWZCYdLGEkIIoQLFA8YgAUIGJyQmJIoqrqAIkoaA3kFtyVwrHipzba3sdB2zsdE3iFLpOrGwOD7Chs0mwcywmMxsMrMBummijImnRjLiDkYa7hpTMS6FVgrZoBtFtxZdK4AYW+I6waKARCSoQRYwkJgphIBIASCDxbMYQGBAPC8D4l9PCNGwBBIgpgKW2J+ZcaPypGnJbVXsd4VQpWikmssmmSIIC2NAIPNsQgYEQkjiudlGEldd9W9lm2ei8l/OgEHmCgHmX0eAuMKAeF4GcYXFsxkEGED8TyCBzTMJECD+5xNgns0ASOJ+trjCvCCScIIAY55FIAUAIZiGkXEYmc8XTFMjFNiN5ybA/OvZ5vkzABGBbbIZSfS1p6oA0NpEaxOtNezENrYBQAEGJAyYAIwRIABEohAGEBSBnSAuS4QiwADGAsQzCTAAzQ0BsphiojeUTF5VyUvEJidHE+2IeRomyGnEhvkyIBtUYybIESmRRaZJFaJUMESahQIGYyfpjpKiTBBpLLPuk1aglUa0YL4HpHCCMUpoASDCXGZxhXg+hHj+xItOEra5X3HiBJiRmFYbltEMzpbG7UcrjuYLJpvmpFNSssc2qYlwBwZhLjMPIADMFeI5SeI/jwADBsRV/3fIgMA8myRsU23zX0+AuUL864lnE89JgEEABgDxAOYyCQwgwPzriecknpvNi0iAuUJg8b+XAANgmxeFbRBXGGyjCCQBIAnb2Ga9PGJjviAMlkHCNgBIYLANEv965vkzAJKQxP1sowgkERHUrsNOpjYxTRNTaySADQoApEAIATaAwMYyAOaKtLmfgFQgCWMuk7mfDDIgkMGClCEhKNQMZk5OL484s7dkrCuaK92RiWgMXVCmwIAbmAQaDmMJJCzTShLmssxEaQKRrWFEE7QCLiKLcIFQwZlkQjgJrrCMeX4EgDAA4j+eJFLgSCqmTCItxq5Q3WCAKMf4S43cioFAmqhhaDAJwqKzKIjE/EtsYxvbAEjCNv95DDKQgADxr2Jx1f9EQuLZbIQwRojKfxcH/zkEGAAwYJ6/whUCzL+aC89JPA+b/48kkZn8u4jLJGEb20hitVqxWq7Y3NggbSaMbSQhrhDC/FuYF4UkbGMbANsASCKi0qlQa48lpmlimiamacIGGySAwBgACaQADBgA8wASzoJJQAAIYSUgMJfJIIGBFJSpIRcaYiyFkg21JeMCxuwohpqJDHYQCSSgRhJkMwgsiAQxIcAhDDhEExQFtnEaSYSgZJKGFkJZKRghFJBpAMTzY8R/PgEyVISqmCymapKG5jPuqT1/sT7gvsWcZcBGiDKMjAWmKjqgSwhMhgEDwQtjGwDbSOI/ngBzmRJIwID41yuAuOp/FgkwlwlAwjZCIKj8n2PAgAEDyfMKwFxh/vsJEJD8bycJO/m3kIRtENgGwDYAkrjM5uhwn8V8jkqAjSQAbCPEfxbbSMI2AJJ4fiQhhG36UumikLWntcQ2YzZs82zCTiSQBIBt7mcbMM8mbCMCAAMGxLOlTZBQgQkyRVkHZS3qIrFHSoqmxqikqCBAKZARptggCIEFTeA0SgiJy9LISQIpsIxlxBWlGVmAsBITNJngv5eAaMFYCqstoXFic91oxdx1quP3+oGnLE3NyqwUsMkCAgxgEQoABBiABASI/x4CAAwAGDAgrvq/yTYPQOX/HHOFuUI8fwYEmP9+Bsz/R7a5n20A0gZAEraxTUSQaRTBehw4Wh0yX2yC+C8jCdtI4oEkAWAb29zPNgCSKEWUUgFR3XCadJKZOE06sSdsA2AbSTyLkiuEEADYSAKMxWWWAVMEBdEwJcFhmoRVIUfA2AXRUDMlIRBZwA6wQQDGGGyKwTyAhIHEGCMEAhAWhEEIEGRiGclIApv/bjZkFkag1onZQeOozrm1L/zO0R4XZ9uoFOrUoFZQwU6wUAI1aDLYIP4HSJ5TAMlV/29QJWGb/1Nknk28QDJY/EewzX8scYX538Q2krDNv4ZtAGxjQBKSMEaI+xkwsH9wQOl6StdhG4CIQAhs/rNI4rnZ5vmRxLMJADspChymqmAbANukJzInmo1tbGMb21gGQIARGEAABFekhGWECIMIDNQ0hYYkhNHYcCkogupC5ySAEShpZGMEAgQpwAYJEAC2MQaMFARCBmyMwdBkBIiCEDKAkQXiOUjiBTEAQpj/SC5iMRS6/YmxT5qDC/0mf7S/x13ZQ1mQHpEbrVTKYBAEQgkGWkBJAwACzBXiuUniv4wFAgjAAEjifra56n8h88JQASSRmQBI4t8uAAPmv0+AARloPJsB8WwCi/+5zP98CQCIfw/bgACRnpAEgCScImyMkQASFLTWODw8ZHN7E6lQosNpEgOJCP4nkgIwkgCQBIAkggo1uJ9tMpO0kSu2aa3RMnGaywTNSWAkoyIsYYMLdClaETiIZkiTYRxJkDgbQcVpkDGAAMxlNhgUwjwnGUBIXGYBCNsAyALAJJLAgQELxLNJ4oURAEYWljEJQDiQhTEOHiABwEYUWhFkEplkKRjoHLg1phBqjbo2u1vb/N2s8HeHhbZZkVaoCUWPRhgjKQACS4CJNBYIAcI2YEBAAgEECNIAAQQgwPzHCsCAQQYMJDZI4oEkYZv/TgLM82eBzFXPTYB5Qaj8e8hgAAEAybMZBFj89xFgrhDPJq76n0ESALYBAwYMJGCEsXi+lsslUYNjx04wjQ1sulqwxX8WSQDY5j+aLbCQBEBIROEyW9imlIJtzBW2sRO5YScpkwbJtJbgBIRbkmkAgkLJIAwpSAkBwvznMCCezfybSIARAowFlpEhUgBYYApIOICW1CaMcBRqCmNSiWsgB22ZjDtbPOH6HX56uMhTywarrtFpCXQ09xRDjcA2VxgMCGwDAszzY5JnSyCB4L+GkPhfR+aqfz0q/14yYLB4FhkAEP+9xPMnrvqfxwYkbANCCiSwDZhnMyCgsTw6pO9mbC42yExsYxtJ/EeTxP0kYZv/SJKA4H42l0mQAiRACBDPJoOcQJLBZbJQJj2VeazojtbgCadRCjlQBpbIMBIEYP71xAsnBIDF82UbSfxLTAOELIywwJFIEBgbZJAFBlmMRYDpLMIwVWOSmolcmWTarONgc5M/Hg75Y00c9SeYtyN6BsYaJCACCSCRhJ2YwAJbIIPF/YQBAQkKsLlMIAGY/3jJszhACRgIJPG8zAsm/vMIEBgk80DmgcxV/ypU/l0MABjEAxgQYED81zLPSVwhMCBzhQBx1X892zwvAQKEDSKARAjTAAADIAwAiHEYWB7tM+s6SinYxk4AJAEA4j+Cbf7ziedmAwLbPF+GQFjB/SyQAhMEIhpgMAEN5AAHWYIpTEQSCSBeVJIAkMVzMJcZA4DFAwmQxItKEgB2IgIkBIBRCIdpxchAGpooFkozdB2ekjJByBx1ovXBYmmOH0EhePrxOb99zPzGwR6UbeaGRfYQIg1FQgoQBAACwOZZbABjgQBj5ABANIxBAhooMQCF/0xCoMAWWDwP899ECJAEiAcSYBsLwFz1r0Ll38xcYcCAeV4CDIj/OuYyCxDPw+Kq/1q2AbDNCydEYBspEA2pIRIQYMDYBgw2ARwdHFAiOH78JK1N1FrJTJ6T+N9EEgC2+ZdIAoRkkLGNgBIdRgRQLQTY4DSyCIOUpAwCI14UknggIWzzLOYyIZ4fSfxbSAUAMFhIoBaQ0LIAYhI4YAwBUNPMpkafyVCSWVYG9RwsxNhVVnXG35+c8TP3PY27N3dodMgTY62MtWInHSAZW0iBJABQAgGAxbOY+yUygMBGABgwALaRxH+eAIwAEP9zGBAviCSQsbnqX4fKv0kAjSvMFQYMCBBgQABAAMl/HwHiiuSq/3q2kcQLl0BgN6RAShSgVkCJbe5nG9uUIjLN/t4etVY2N7fJTCTxv5Ek7mcbANuYF8w2iRHCBmQAMhMAY+QEQAqCxAnFSUkIAAMGxL/INpL4ryQJ0liQgGSUEAmlFRYTtIAMaMVkERmCGJhqMi2ANDtHI8MY3DMvnD+5xdN2ZvzQk5/AbdsL9vsFg8RGqzQlU5noJmEXWpiZjVWRBAAYy5hnS64Ins02tpHEc7ONJF5Ukrifbf4lIjDmfxYDBgkcPJDFZTZX/etReSZJvGACAAwAmOdkAEAAgAHxbOa/n/lPIa4wSMJOhDBgG0lcIa4w/zoGBAgwz80GCcA8iwJsnj8BBgDMs1ggEGAADIgXjQFxP9tI4goDIAEYEC+YQQZA4lkkMOZ+trGNJOxEEqXA3t4lECw2thDmRSPAPJAB8UACzBUCDAgw/9EyE0kAgACQBCQAksA8B4cJGzAhY0AAmKIOKQiEbAzYohgKprQkGgQQEgkIMM9kkECA+a8lCdsYEIAEGAQYQtACMpKxCgeYJCPJAIeIMMtO5IbYPGj0+1Baoa89t1v8/NnbefyicLCxQ2uVbfcUVdCS8EhHJV0xQjJISAEYECDAvDDGAKSNJJ6TeCDbSAIMgAEhAEBgQAaEJGwewNxPEgC2eeHMFQIEmMskBNg8i51EBDYPYMAgIQtjJGHzTAYMiCsEgAQYRAKV5iTCYAMCA+Kqfx0qzyQJANs8J3GFuMI8mwEA8fwZEP/9zH+8ABkwEmSaCMCJIrCFbUoETpOAEGAeyDYRgW2evwQqIK4wAMYIkAIbwCBjQwgQYJ6TBBZgjAGDwZigEhLpRBKZSUSQmUjihZLB4goDRgoQgBHGADJOAGEDGAkyjSSMAYGMwiCQBSGwSBsAuyEJIRLARhLZJvb2L5EkWxs7CGEb20QIAAMgMCCeSYjnIiFEZhISxthGEiAAQIB50YgrzAtmJC6ThM1lQkBiGxPgQIgCJAYJK3GbkAQRJBWXgToK0WgFWjGKyhAjXZpG0kpQE+QEBDLYgECBACkRIPFfQhIAAiwBYBuTWCIsQLSaDJG0uSAENmpGLSkJxdAPlX5l1gR2ZW8RLOuCp5/a4BeHs/x1GzncOEOOC2a1p07Qe6JJ2IVE2KZL4S4QIAGIy8xzCMA2GJAAAGFMa4kEtokQlpEABAAWkpAAQWuNUHC/kIDAbhgjgQIwzySePwPCNs/JQGILEJIAQCCZNIRERJBpjEBCBmMyTSkBGICIoGUDGQGZQhJgwEBBAmciCWFEYhKpYDfIiVJ6JicgAGwjiav+RVReKAEGDIhnEwAgwLxgAgAEmP9T0ihE2hiQhEmMsSEtFMHURkRAVJyJBJKwDYAkbPOC2IFkwABIwggBGEDYjYjCFQaDFBjzbMJpAEBIAQhkMIxtoI8OgMwkogAgiX8vAyDA2AaEVABIJ8i0bEgiW6IotJY4DUCNyjgKPAENqQDGNsIgIa6YxpG9vUsEhdlsRikVDLaJKAAkgAADGHNFMYSCpJEtURiFwGBMhIAknUgBNhD8xwlAQGIbMBJkNpCQAhOAMEnKCAgH2CCjIiyIIrpMrIFWG0MHUzGrnIgIioKUaTKjTAiqTRgSSJkAkGgSKAnEfxUZbCMJCdKGYsJJNii1klMyk9A4UWigACq0Cg2UwUwLVgzkwcC43XPhmjlPObnFbxxe5HfHQy7OtmitZxYLckw6JxlQCNSCETGFoAAYYwAk8YJIAgEGJIJCy4lSgtZGJJNOrAQKUsEGBCIxEMyoxdgGjG2mlkgNBKFAEnZymQwWkshMACQBAOL5C6SKBHZiGTCXZVJCYMhMUCAFBlADTK2FlhMgIgotGwASGCOBVLANJFKSTsC0NDUCqTK2Q4ahUTRnPusZc0JRsME2krCNJK56oai8yJJnS0BcEUDyvAIQICD5j2UAQPy3KY3MoJQOCSBpDUrpaDbYRAShSqZJg8TzkERmIonnRypAAsaAUxAASSkAps4KbWyACIFkJGEDmPvZRhIQ2AlApjHJbL7ALQETIQBaGymlYhsw/1oGIIAEDA4UExGQTkqpTOuR+bxnao1spq8VECixR8ZpYmyNrl9QMmi5BoJsQZREGkmMbSIAm/TExd1zHD92nJ2dY0RXyAZ2IpsqAYB4DgqRTrCJYiQBiQG5AAIAG2SMEf+RDBgASdhgQyk9bQzMSLKiFKh1Tk6FYZhowxFmgmwkjYZRVCLNrPQsSPZbY9UXYmdGsmRspijJEqgY2dCSMvVQE4fBxm44jIqhif8SEg0jQDZSYAGTKF3PNE9qM4uEIijZMXqDNbBns+wrw+acsasc9kd0UelHc9CLe4/P+bmDczzuaGR/fjOZpquVaTiin81YupHAQtBlQQKFkAQ2Fi8yC7DJNoFEZqO1BgQhIEROiS2gIEHXVWwzTUvaOAJQSqXWQp1V0g0UtAlaA6kiicwGJJKICABsAwABJM8raTkiARgDIEKVcKVGxzAM2AYawzhQolBrBZmMxmIxxzbrYUBREUG2CTAoyTSiEBFMOVJKAEI2LSeW6+T48Rt51KO2uLR7H894+p1sHjvGmA25ACAJ21z1L6LyolACAovnL4Dk2YLnoeQ/nMV/lySJUmhtwIzYE0bYhcwEYBwnAqPoUHQQARaZRhJ2EhFEBLZ5NoMMgCjYRhJykJggkUQ2kwzklIgOEQjjNmIJCQxIAsA22EAAQggExoyrQ0oJbIioGFNKkNmQChKX2eZFF1hghCzARFuQ05rJI6NHSlSWB4ckjVChuWFMCKZpRAqiNqZpBBqwpk1GzBjHASEQpI0NKMAGkt0LFzg6PGJra5v5fAMA2wgAgY0B29gmQoCI0mEbI6oq2GDTMKUUCIGFMDLPZCzzbALEsyXPFjyn5FlsFIXMhlTJlthQ4hAUZAOPEJo4feYY191wDdffcg2nT59ga3POrPYYs1oNHKwnDs9fhDvv47H3XWDjtnu5sLvHcm02LyWlQT8ZcsKRBMLdSAZgEw5qBjZkmgzz/Njm38s2kpBEs0EAQjaZRjWo1UxtzXwUg8TexozD+Yz1qQ103Q7HHnoz9UHXsnPtKWbXnKTf2mCa1oxHR9Tzh+wfLrnvqc9g/Nu/ZWd3Yrposg24NPpayBxZhbFMJVAEYCJAEmGRPJsAmRcoMQAqiW2w6LqOcZggBUzUEPaE20CplXk/Z2Njg+PHtph1c0oUhmHi8PCQ/YNDDg+PmKaBBIoKYDKNFIhCplHhCnOZJGwBBhkMIIxQVELCTgKQIKdGxsjYlpw4ucWZkyfY2d5kMZuBgoOjgcPDQ3Z3L3HuwiXSQVBIT6ShRo8jaTkQRTiTzKCUjpYNIUqYrc0Zb/Oeb8hrve5rcmn3kPms8JQnPo3v/K6f4cLuAVGEJAAkcdW/CN38Ym9tHsA2z5+4QoABwAEIZJ6HBRiU/KdxAAIEGJTg4L9CkuDkzKkdXu/1XoX5QmQKOXBOjOMINi0bJrjtjnv4wz/6B/p+RjaIKGRORAgDmGdT8iyuQCJB0KE0aEXmkse++KN49dd6Rfp5R1dmFBWKDDYWIGEgM8EgwC1JQzZomTRPZCbTMLBcjvzhH/wZtz3jHpIKUbHBCMmAsRMQEEACgAwOwKAGGKlQSqWWig0CwEQb2dgSb/Imr83Nt9xMLZXMpOvAToRAMGWyHifO7x7yYz/2s+yeG3nwLdfyKq/6GErpqGXGMK0QRhKWCIlASIDMNE1You9mdH1P13WoBASUqBjI1pimiXEcWR5MnD93gfMXLnH+/CV2L+6TKSQRpRCl0DJpNjUq2GBzhbEAzLOJZ0ueLQBzhQFzP2ej1I7MZGpJKZVhHOlpXHvtSR7x8Ft4sRd/GI94+IO46ZYbOHP6BJvzniIAI0A2ELRIcjJjA/YvUC9eZLrvgLN//zj2/uYp8JdPY/60+6jDik6mS6FcseogFczWhflQaKUydMYxcj/b3E8WD2SbF0YSz8EGgySQSIwlCiLGJDFZC5pNzNZJpjh/bJP9l3k48Zovz+mXfiynH34TWyePE4sZrQiKsE3zRFEQaZTJMDaWo7nttrv4h797En/61//An/7533PPXRdZTYa+oykpLlQCSSAREkIYU2tFQARECUzy/CQGGzDORiiYhgGpQjPjtObM6eM84hE385Iv8Qge8cgHc8MtN3LN6dNsbPR0pVIUgDharjh34QJ33X4vT3vaM/jrv/kHnvjkW7nnnl3GVpn1m0xOjDEGQBghQNgNk4C5ny1ERRIFM45H7Gz1POIRD+ElX+rhPPoxD+XhD30I115zms3FnFoKBlqOLFdr7jt7jjvvPMfTn34H//APT+Yf/uHx3HP3RcaxUvsZqcQkLQMpQAYFMvS18c7v+GbccvONfMd3fR8HyyMe9tCH8uhHPYiXeqmX4iu/8tu55949SilkJhHBVaBIZHM/2zwAlX+RucKAAIAEgmdxAAAGxBXm2RIQ/+FksPhv4UAtOXNyi/d+97fg2uu3KXVGULEb6/WaWdczZSMtfvcP/5Tf+M0/ZzabA8Y2UgESMCCeH9tECBJk0ZVgmAZuvvEkH/Eh78wrv/rLoAC5UqKQ00CnSgMUIgXTOCFEVwpC2ACBSdIT6UbLpLXgzMktvv3bf5jDo4bUY4MCJAENA5gXSoAQICyBAQGGYdjn9V75VfngD3kntrY2IEUplcBIwdQmSoEJWK7Nd3/fj3C4t0dhzoNvupYP+YB35dTJ40BgTViAjSRCQgYZLGGbtEFABJfZSMKGzAaIiABgbAPL5cjB/pJz5y9xx21n+Zu/+Qf+5m+fwB13XWAYk66f05XAmWAAcYWABMS/zIC5wiADgCEiQMY07IHmgRd/ycfwxq/zUrzEiz2am2+4hs3NOV0tXCYwyWpsAEQEtoGGR1MFih6fPIlPHycfbG542Udx3e5F/Ixz7P71E3ja7/0h0989jdP3LDl1NGNzlUCyrrC3kRQGwiYyuJ/NZQYQ/z7mMpnLArBAmYRBQJsmpsUGd++MjI+4jhvf/LV48Gu/CvOH3ILmG0iFFmIIMElMphgcBbVgJSMFmlU2ovGYl3gkj3rsw3iTN38d7rzjbn7rD/6an/i5X+dpj7uVedeTMikQgI0BSkFOBEgCjADMs8iAwICARCgDAAkEtGHJdWeu4Q3f9JV5tVd9OR71iAdx4uQmfd8zTgYHEaJGQGtAsrmx4OSJ63j0Q2/kdV7zZbi0/wbcetvd/PGfPI5f/40/4YlPfAZjE13X0TDY1AicRuKZDCQgbC5TmGlYUXp4zVd/Kd7qLV+Hl3mZR3Hm5HFmsw4w6cQ2UiICuWNzVjh14hYe/cib8Wu/HAcHK+64/S7+/C+eyE/+xG/yxCc/g6gFI4qCDGMZbELBNdec5EEPuobv/84foq2SN3+LN6GfBb/1a7/BzuY2b/+2b8zXfeOPEBFkJpKwjW0kcdXzRZWEbe4nCds8m3hOBgwYlOACmGczz6IEDBgQ/3kMAA7+qwjhKqTCrCSlbjCrQTZjKot5QIguC10Jss4oAjmJELaxE4VwGiHuJwq2QYmVNCdF4ChMmDoP3vO935FXfuWXoQ1J13eEhJ2kAgnURroyZ5gapTREEC4oJ5CIYpoT2QC0nJjNZrzBG74av/iLv8Ydd1xiaI1sgRwooGXDAOIymSsswNgGB8gY6NThXGEZtR63ie3tOe/3Ae/Fzs4O2Rq19BQJOzGQ0TDBNJk//N0/5Ue+51eYhg5FcjQ1QkENkSGKepwCmbTBEDIIlCABAgQIbGMEFhI4BIAUBKLUpNsQJ3c2efBN1/DyL/1I3uyNX5HzZy/y+3/wl/z4z/wGf/v4Z3Di+CkaE0iIIFMgASJzopRCppHEczLIkAtUVmSbUFTAQGBXUiJa42D/Eo999IN4z/d4G17tVV6GnZ05QjgFwGRAQoDTRAkyE2MUgW2KDEClkSkmClMkw7ynnD7D7NQ1nHyFl2Dn7V6Pe3/h97jwA7/KvX/8NK6xCQ0kE0eLYAvhVUMNSsJUgkGFQlJyxBRA3E8Stnl+bCOJBGRTFDiEMwGICQrCMbG2qRVKmzja2ODeMfFbvyYv8SHvwMYjb2YsEFmZSoBMGpoABU6oFFQmhkhskAq2cS/aOBGqbG5u8KhHP5SHPvwhvMkbvRrf9V0/yPd9/88z29giEUmlTaKUgkjuF04kYYwFkrGFBU4TJVAWwgCJKEzrkTaOvMmbvBof8AFvzyMe8RAQRAZRgpYmbVQKLQQSYKQCNkQlcwTP2NnpePGXnPHYl3wY7/COb8LP/vxv8h3f89OcO78LGUjiftlMqWJqRhJSUkKEk9XqErfccoaP/ZgP5LVf6xXZnM8Zp4kShZYQKmQ2bBNFmOQKEwpEwWk2NzZ49KMfycMf9XBe/w1fmR/8oZ/l+7//Z7A3mACrAYWISsnGsY1NLtxzkbq5w2u9yktw443Xct2Np7n1SbfyO7/1+7zvB70Xfd8DIAkA21z1QlF2zjz6s3km27xoDAgQIEA8L4MMABgQ//EEiP8OUtA8ce2p47z5m7was51tKkIEKZCMJTBEgSfcege/8FO/yWw2J9NIAQhJgACQhCRsIwkUiKQrHc41tSTLg0Pe+Z3ejA/4oHcmJCRRSsEANkaQE130tFyD4Ed+6Df467/6e17qJR+JAhymZRKlAgJBLUFXenaObbG7d8Bv/e4fMp9tkw4sAJMYCTAI8YJEFETgNF0vbC7ztOJTPuXDeM3XfFlaG6ml0BpYBonEoGCaJu696xxf+dXfya2334tqBzLXXH8db/R6r8hsMSMiuKJhgQEEIa4QKAQSSICQQBIRgUMgYRkwAF1ASBQFtnEmIbG9veAlX/rRvP4bvzbHji140pOezHrVUBSQiSggACMZLEIFMM9DgAYyTYk52UTtKsOwwhLNjdm88Y5v/8Z88sd/KK/wMo9mc1ZIG9sUBREBNhaEoAKhJDCBKU7CJmoFG7ekNtMl9IZopkRho3bEaPqu4/TLPYbTr/hiLEdz3/lzrJiYN9gZIJcDEZUkGEOAqGkCIAIQLypJSCIkLpNAIKAAFWElAoJKSqz74OzpDbbf68142U94f+rDb2avinHW00plKAEIJCKE1ZAapuFJFFWqCjLIRhZFgQNMIz2Bku1jO7zqq70yZ645xR/8wR8T6siEUkQgsABQBCggIAjAYJGtUaIgGWTsRIKQyGnguuuP8VEf85587Ee/H9ecPkmSlFJQFIyRRJQAki7AbcRtQjZyUgQlAgTGRK3gIEJce/0Z/uAP/45zZ8/T9zNajggRUYgIWptQAIhQRWpkLnnlV34pvvhLPp2Xf/mXpFZhkq4UUMNupBuSKUVECGeiKCgCZyOzIQkJTMOtsXN8h1d8pZflYY94MH/8J3/CejkSIWQQhdYm5hsdj33so7nn3nu48ZYHcfddd3P6xCnOnb/IMDYe/rCH8+u/+UeUUrCNbUop2EYS/19JRrxAlJ0zj/ps/tUMCBAIQDwPmWczIP7jCRD/HezEHrn29DHe5I1fnfnmDiGDQRJgHACmhHnSM+7kF37mN1jMF7RMFAVxhSQeyDaWkAIn2EtKQFuveP3Xf0U+9VM+jI2NDgNRAiSMQUJAGFqbSCc/9wu/w5d+yXfzD497Ai/5so/iuuvPoBCSyAYSWCYoJA1kbrjxBv7wj/6Ms2f3iDIDCZNIAAIb8fxJAQiAWpOWE7ZoueJ1Xvfl+aiPeG8UDQmkoJQKJMjYAok0fPd3/QS/+ut/gmshVbEbp8+c4o1e/5XYWMxRBMakEmMEKAwyIgEBxhiTmMQYBCYBA0YYCwhDG4kQYIQRBgCCsY30M/MSL/EIXuolX4x77r2Xu+45CwhbtJyQQIBtIgrGPJsAA8I0SpkxThMOgwsRQS3Jox/1ID78Q9+N93i3N2dnUWnDikhDBCEREpDIRk6KBBZpEwpAGIgQmQ0JIgQhCIFERBBF5JTIxrWwnho+uc21r/6ycOMJbl9eZDi3x3WXGjvZcdAbLFCAoGACSFUgeW6SkIQkJCEJSUhCEs8ikUAgqgUtsRtZgjGCNuu4+5oFm+/yhjzqw9+d8brTTKtkoRnNRgQoMEYGsiEFQSACIUyCGqYhGZMgYTVKADRqLbRMDLzsyzyG6669hr/6y79jWDeEkApGSCAJAwohQDZOU2olM3EmAG0aCZlg4hVe6bF82qd/KK//eq+EaAQCgW2QQZBO7AQMaZCIKCiCBCyBAzMQIaZJTK2xtbngp3/6l/mpn/4NkECNiAAEDmyIgGEaEBUbxnGf133dV+CTP+VDefCDbsKt0dUg0shgoJRKRBAKMGSaiEJzktlQABLIKCCi0XVzptZIjzzi4Tfx0i/zkjz+cY/nwrmLlOiwC1GCo+URD33kw5Gg0Ti2vcEf/M5vE7Xylm/zdvzcz/4iz7jtHiQBYBtJ/H8nGfFskrifbcrOmUd/Nv8mAgIQIJ6HeCZzhfiPJ0D89zAKOHPiGG/6xq/OxvY2JUCAAWEswKYU8aRn3MEv/exvMF/MaZlIwRUG8RykAIn7RUxkS17xFV+Sz/6cD+fUqU2yBQoBYBtJgEBimNak4Dd+6y/4sq/8Xi7uDSyHJQf7e7zcy78Ei3lPEIhAEsJIBTBJY3tnmxtuvJlf//XfxRmoCBtskAQGYUA8kCQgkAQy0kgpBbtx080n+eiPeh9uvvEUmY2QEEFmQoBtENRS+M3f/BO+4eu/hzGDJkAVbM5cc5o3fv1XYmd7E0kgYUAIhZCFEMIgQADmCiMJAWEQRhgBYZDBYZBIjCUMoEAhRGCLwJw5tcOLv+SjuXDpPE9+0p2UrgeEMQgUhXQinr+gJ92gTISSQk+b1rzOa78sH/kh78pLv+TDkQ2ZlChcJsAgJ7IJIEJgAcIEKWEEIZAIAwFNMAWMxbRiMgCbqUCphZxM6ysdlWUnjj/6ZnYedhMH5y5ydOc5miCzERKlAU4cDQssIScAIF4UkrifQyAoQBgiTVGwnonlPDnYLHRv+eo84v3fGa4/Q6owa4UyJn0ppE2SFGCG6FUgk6CQCbZJEgAJpAIUpIIyERAYECKQRWPi4Y94CPP5gr/92ycyToVGoEgAJGFBWIRAGAJaNiIKUCjRIZKIxlu+zevyUR/5PjzsIdfjZkIBmVhGAtuAiRDCSCAFKDCAAkXBaWQRYYyZnNQOzl044ku/5Fu579w+EUGUgt2QAixAtByJgBKFcTjiTd7kNfjET/xgbr7xGpRJUaEggiAcpIUo2CAEgJ0oQDSKRCiQAQtRsIUEIVAkUyY3Xn8Nj3nso3jqU2/n3nvPE+qQBTZ33H4XL/NyL8X1117L6nDFNddezw033MRf/OXf8lu/90d0dYYkbBMRZCaS+P9MMuI5SeKZKDtnHv3Z/KsJCC5z8PwJZED85xEg/nuYUsTp4zu86Ru/OoudHWoYbAQgYwGGEuJJz7ibX/qZ36CfzckEqQACBOI5SAJANoqRbHDjTaf55E/9EB728BtprVG7HolniQjAAKgXf/U3z+CLvujbuOvefZoCZO6+6y4efPPNPObRDwcbEKGgtREQSCCROfGgB9/M3Xef5a//+u8ofY8QNoAAkBIQz0mAkISUSImAUpN3f/e35g1e79WQGqUUnAIEmCiiKBBwx91n+bhP/ALOXzwiaqGlkTqEOXX6JG/y+q/Ezs4mmYkiQAACQAYZBCAuk4wEEkgCjGywkY1shJGgFZGAFaDACqwAAgiyTZRSsOHYiR1e8qUezt///a3ccfsddP0MO1CI9IQkhHhOBkAE6REJCoVxveYt3+LV+MgPfxduuvYYpQQiwIW0oIBoBIkwAkCkDU7CSciAgUROaEmqgApSgI1sAlEdFAd9E5Fm3QWlGdss1Vh0HbNjW5x85IO57+xZ7nvGHZycCjWTVkwkSIWUkBJsAEBgAQLxAkkCQBKSsCEwBbDNWIJ1H9CL9UPO8JCPfz9mtzyIqYoRQwlCxjkRVWDTE0RruK2JKqKI0hVmtTCrlb5WahSyNapAJBGVGoEzkQMRiMAKkomHPfQh3HHnWZ7ylDsgCmgCC0kIUAFJWGABTiSBAzLZ2z/Lu7zLW/HhH/GuHN/ZoUalqwVspIJpIIgIkLATAAHKREBgcKOQFDWwQRWHMBNRe370x36Fn/jx32K22EAUpmmiRAUHUuF+AtarA176pR7JF3/RJ3L65DYFU1WxTSkFp8k0UQRKTAMlpmE3AGzAgRMgiChgKKUyTSMRBotSeiQ4trPBTQ++hT//s7/h6GCJnbQ0q9XI4574eA4uHbBemafceid/+Ht/xBOe+GQoC3KaAGitERFI4v87yYgXiOAFEhBAAAEEEEAAAQAWL5QFAAQQQAABBBBAAOJ/ozDgwBaSCBKyEQYBYGQTFmERBrkSrhR1iAoEEZVwQQgBAuxEShSmK8HWovLhH/7uvPzLPRoy6Lo5bmtwQySQZCbNCSF298znfd438NSn34MxzkDuWA/B9/3Qz3N2d4/BiSKwQF3FgFXABYCcBt7vvd+JRz7yJtzWhJLLDOIFEfezk4iglOAxj30ob/bmr0cphdrNyBZEFNKNKNDGiWkcmUb42q/9Lu648wK1W5ATFAfYCONs2I3MxDY4kYE0MoBRmJBordFaIzPJTDKT1hppY4kEEkiACEICOuyK1IEKJkBBMySgKiSBRQ4Tp47v8MVf9PHcdP0WbTigEzAlXVRknou5TCY9UUsl3DGNI2/9Vq/Gp3zS+3H65DbRVWoN2jShAJEok3AjZCRhQ7MxAaXgCNx11NmMrp9T+wX9YkGddQCwnugGWLTKbAxiMNFgtAnEvCURYt7gWJ1zSabN5iwe8whe8rM/FL/By3GhK6Rh1pJWgklz6lSZZSNk/q0EhBPbECKKgGCMGbdu9tzwnm/H1ku9OGxvAJWNbkZjYqoNlyScdAnORgKl26RRuf3uPX7vD/+BX/6NP+FXf+vP+NM/ewL33rtPy0LpKhMjaTO2hhQoKs2GEJVChzi2M+Pd3/XNOHWyo7AmW+IiEISEDBa0AKLD6shMcGM17PF2b/eGfOzHvR/Hdxb0fQHMNK5INyaSKIGdJA1jbJMJikr0C1R7StdT+xkuhcmGkkxtIJspteeuuy7x9d/wvSw2t2it0dLUOqeUOSBaS+wGKUoUbrzhFJ/4iR/EyRNb9KVSoyOKUJixjbQA94VWknUOTIBLRXWG6hxHT+16outRnZMRNDeIRsuBWT8nU0hBTmtsI4lXePlH8d7v+bZM4z5dZ5KBRiPHBX/x13/Nr/7OL/IXf/kX7B6sSAtPAxFBRBAR3M82Vz0n2wBIovJCGRAgnocBxAsnMCBeAPO/kxAFnBQFAsCAQQYgUmRwmSREQa7gihBkgI0kTCIEAhuEgQSC9cERH/BR784bvN6rkG1CKcxECSGgEUBjyoGIyoXzu3zSp34tj3/ck9nYPMbUIAKEyFb4u394Kt/ybT/Mp37SB7Mcl9Tag5OohWyJEBAokutvOM6bvtnr8C3f+qNgQQoFl9kBNpJAgME2EcIYIyIKLZe8y7u8NdecOQHNjMNELZXWkohCtgY2OPilX/xNfvM3/pT5fINpapTocU6EEwwiCYPUiChEADbIWBAISJbLgTY1ohSEkcCYKwQKsLGNBVEKXd/jNBgEZBpJAEgTIUjE5CSqIYWnnmuOm/d777flq77qBxjbRFc6pmmEKIABAQYZSABwQSq0tuKN3uBV+PAPexeKGmRPi6S1RukMORKCkGkpQgISRwDBctnY3Tvg7IVL3HfuArv7hxwtlwTBfD7jxEbHse1jXHvyBGd2ttg8tkVWMWFaMXIwAs0N2RzNgn5s9H2llWDtRvfgG3ilT/sQ/nb3azj63b/lmtXE3lyMLTiRhUIy1ADEFQbAgHjBDISEEpRAQAvTtWTRCvdEIV7rZTn11q/PQDC2iQ7BkFQFGY0sAQnVgoDdC/v8wR/9LT/647/IPzz+6VzcPWS5XlEQXS3ccP1pHvPYh/BGb/46vPZrviInjs2Qk5YCGtEFmYZMutKTbeIxj34Ir/VaL8f3/+AvMJsfwxJChI2B5qRhwlCj0loiJl7j1V6Gz/rsj2NzXpiaCU0kjVo7DNgTaUBBaw2AYZi4cO4S9957gdvvvcj5c+dJkp2tTa695jTXXXuaG689xs7ODpMbq2Xjh37oF7hw/oDtnWPQIFTIBs4J20iiC2EK8sRbvsUb8GKPfTBFJp3YBZxQEhucIrOBwZpxx+338Dd//Tj+9m8fxx133MswjBzbmfOIhz+Ml3mZl+DFX+yhHD++hWMCYBjXdHVGawOlCgzzOsOsebM3fi1+6zd+n9//o7+k29ikGdo0UWcLxAaRPQ2THukImk1mIonMRBKSuOoFovICmSsEFv92AvMAAgwAMmD+dxEgUBIIEAZwIowFwpBCxRgAgUFuCLCFQpCJEwSkQDZgoIGTcVzz9u/42rz7u781s1kP2ehqYCfCJMaqNBLLHOwd8HVf89387u/+KYuNTWxDQjBBgIFa5vz4j/4Kr/Par8arvNJjmKaBrhacQjJg5EBRmWLkjd7oNfjd3/1jnvD4c4iKGDFJULEaKJGEDZKwk6QhBQcHB7z9O7wWr/OaL4enRhGUUnBOlCjYIjOgBE958jP4oR/5eVarCUdHFGEPmAoeEYEwCGQjBygxQhgSjEgnP/3Tv8af/MGfM9/cwjZRjUiMEJVaOwKBoHQdZWPG9skT3HT6OA97+C089CE3slhs4ExkCAksJECQBgSFZL1qvPZrviy/9ht/yV/89VPBExHQEMJggYQ9EgJcKLVnmA55mZd9BO//3m/LzqzHDbJPMqGGaGPSRQDGQJaOoQ1ECfYuLfmbv30Sf/anj+Pxj38q99x7kYOjQwy0aaKoIqBqos42Obk95xWvP8XLvupL81Kv9NKcvvlaShpTWPZBP0EAE2JZk6AQgqiFNjU2brqBh33oO/G03Yv48U+jo+GYONwQsyyQAgCMuZ8wIJ4/AcZUizqJoYK7JDux7IJ2ouMl3+YN8fENuvVELZVSgkEwKSgO1BpGrG2e9Lin8i3f/H381m/8KfuHI1Eqtass+g2yJZK58657uf3O2/m9P/wj3uxN34AP/ZB35aEPuQ5caYjICQGSmdQT2Si18bqv8Wp8/4/8EiixIcNUgxCThDARItuEDI942C18xEe8B4s+yUxCAEKqJAZABJlJGlbr5G/+5nH8zu/8KX/xZ3/P3Xee5+hopOVEZqNUsVjMOHZsmxd77EN5rdd5JV76ZV+c2267j1/8xd9ge+s402AII4EAuwGJXUiZcRh41CNv4C3e7LVYzAoQSBAGLFprJNBckOBoSH72p3+Nn/6pX+WpT7mV1XJJm0wpczIHfjX+hO2tBa/ySi/Fu7zLW/AKr/BYFDDrKuM0ECFwIIk0OCvb2xMf8sHvzt/89T9wNCauQF0TrWCLJBGAC80JgCQAJHHV87LNA1C56t8kMUEAAowkEIAA8/xYBgwYMGCQwQYbq1G6hpuZxpFXf/WX4eM+7oPZ2OwJJcZIIltgFSyj0tAoIjt+4id/np/9hd9hsdikNeNMIgqZxgYolBKsliu+7mu+g0d8zedy5pot2jTShWitERGgwDY1Cg950M28+Zu/Pn//d99GPzvJMDQIYxoANs8k7ERhCqa1FQ95yGk+9EPem8V8jqckZOwJqWBMumEgx+RnfvbX+YfHPxXFjEyhEFhgUAjM8yGEkISd2CIT/uIv/44f/olfZXNzmykTIokAA3ZBpRIKFKLWnsREKSxmHceOzXnVV3lJ3uWd3pwXe+wj8GggUDFCCEgbDGBKqexs7/Bar/WK/PXf3wppnIHVCImWSVc7pkkYEDAOh5w8ucV7vvtbc/ON1yNPKEamTEIAARINYRsELUcoM/7mb57OD/zQz/K4xz+V8xcuIkTEjFIqDZMyioA0mZXlsrG+eA9/87gn8cTf/kN+7cZrefN3fRte+U1fh9joqFHJrqeOphpShZBoTlBQojDOKotXfjG23vuNuPdrf4BHP+USRxtrlvNCWQXd2shBChCIK2SweL4ioVWTMtWmS5E2YxGrNrFz6hhn+jmrC5foT51gXczaa7IFdqFmYTYVUOFP/u4f+MIv+Gr+7u+eyGpIZvNNWiZJ4lxTayWd1K4nLYah8TM/8yus1wd81qd9NCdPHKOUDguwAGMnCtEwL/GSL8bNt9zAnbefp846DNiAQAow4EYo2dwO3uXd3oyHPexBRBQyk1DBNCTAFQz2mugK99x9ke/8zh/hV3/lD9i9sKQ1IxUsgSpEYMTB0cDewVnuvP0cv/Xbf8ojHvVgxtHce+9FFD1WIygAZCaKBBtIMLTc5w3e6JV52MNuBIHTRAAGy0R02I2+wMXdFd/67T/B93z3j+PskILabdDNCjlBUU+2iaMj8Zu/9ec84fFP4mM//gN5/Td4VYZpRE5sIQVgABRBG+HlXu6xvO3bvTnf+X0/RWiOSEIBCBtkAHPVvwnBVf9uRgCIwIB5XsEDOMEJGABjooCZaOtGTo0HP/g6Pu3TPoRjO9uQEzmNBDCODYWgBI7Caj3QdYXf+Z2/5Du+8ycZszIMEyAiCiAyExucAEHpZ/zVXz2Zn/qZXyVtCOFMhHAapWFKCiA13vzNXo/HPuahDMt9ogQlCgpTSkEI20hCEtDINiKv+aAPelduuekapnFCEmQDN0ICQ9cXoiv82V8+mZ/5md8AzTACGYl/kSScprWGBApBdJiKS6DaQa20CKYQk4JBsHJjpWQIyK4S/QxUWY/mvrNH/PiP/yYf8ZGfy1/95ZOos4rLRApkg40AMGBsg4OXeqlHct311wDBOIGUAERAa42IDhCSWR3u8W7v8ha84ss9kvRAKR0TpihRNsikRsGASqAodLMNfvzHf5NP+KSv5Pf/8O+4eHBEmW+TsU2LnsFBUog6xxSaxZQF1Z55N2dzDHb2kvWT7uE7Pvur+NbP/UrW5w7YrnNYj6w9EdOE0+TUQGAatQRLksPNnlve9HXYeLHHsh+mTCtKTNSViQwwYDBXyADmhVGaFIydcAhlUJs5lkE+/R7+5hO+hsd98jfw5O/9WfwXT+D43iE7YTY6mLxi2cGqb3zrt30/f/VXTyKzMJ9v0rJhgREpGHKi2dimNTE2SHX8xm/8CX/5V49nNpvR2kAQ3M85ERFkJsdPzHnsYx/NMI7YxoAkBDgncKOQrJYHvM5rvTxv9EavwnzesV43JEiMDZlGgLPRl56nPfUS7/u+n8i3f9tPsLcPjp7oOjKMomIHJkgH9oxSNlHdwuzw939/J094wl3UsgUOQgICuwENCSCJkrRsnL5mm7d4q9clirALUmAMgnSCOtpkxnHkF3/ut/je7/pJ5rMTlFhgOqasmI7JYAVR56jMSRbcc/aIL/3yb+UJT3oGUTtUA4WRYBwnLNMyKaVnPa14+3d8c645fYpp3XBLnBMCZCOJkLjq34SQhCQkIYmrXkQODBhzmYMXRFxhwDbYgEEJalhJa2u6Wqkx58ypk3zUR74vN990DTmZLnr6OidU6WrHlI1xGhimkdrN+IfHP52v+MpvZm9voLkgClhkJplJKUFEgExmwylqWfBzP/PrPP4fnoYTpmkiIhBChoggDGRy8vgmH/wB78Y07VMlpilpk8nWABEqSIFpOCfMwGu81ivw2q/zyiyHFV3tEYKoSKJlQwrWQ2O5XPO1X/+dnL1wREMooBTINiIZhblM4rnZSUQgiVCQmZQS1FlHNpEOoCJmiDmKGREdoUo2Mawby6OBNiaFwAmtma7b5Pbb9/jAD/5U/uLvnkArwsmzSEISUYRlQsGNN57mYY+4mfU00PcF0oCRROaE08hiHNa8yiu+JG//Nq9HHzCrIrNR3IMbHZXIgJwImcxk/+CIr/7a7+crv+o7OTwaKV1FEUyZUAOKcAjbZJpmU2qh74JsExJgKJmU1ZpjCX/y07/Kl33EZ/HUP30CM8xGSRQwOckAl8AEbWxg0/Uz6ulrePTbvyUXtjbBhfmhKS5YghAKERKSkIQkJCEJSUhCEgApkMEh1rPC0AeXDQ2GiTMXBk49Y5fFT/8pq0/8dp7yLp/N33/QF3H3V30fB7/9++jiWQav+a0//jt+6Td/j6gFh5g8gYQlWgIq4EAqrFtCCUpXaYb9w8bv//6fM7WGnDhBEiBqrbTWkETtxEMeejMApmEnGeIymwAyJ06f3ubt3+HN2Fz0OKGLnswERkp0iEJ6wCR/+qf/wAd80Cfx+MffybETZ1iPS5LG2BpIJAnFWGAFiiAtHDBmUuqcfrbJME5IBajYxjQUiQ22AZiGJW/0xq/Jg2+5FkWQzUQEZICNBJkJKjz+8bfyQz/wU0TtWK6PcCQqopTC2Bq165HAShxQ+hkZPXfcdYEv+7JvZrWeaC1xGhsiAgWAiQiqzM03neJVXvVl6boCgA3YXPXvRnDVv0linpsB21g8fwLEZbaxjZ1AA5lxvabrzbu/x1vxWq/18pCNQGDIqSFDaw2FkERfgqc//Q4+6zO/mmfcfgErwAUpAJAgAuzETiQAgYNSOp5x69387M/9But1A5nWGgAgQkKYQqFNyeu+3qvyFm/+eiyPLlFLQSWQBECmyTSSCJkzp7Z5l3d+S7a25tBANiETFkohQ8tGZvAt3/Zj/PXfPInZYodGMGViJ5KwDYAknk08mzAGm2xJKYXJE44JhTENkyBjN8iGbAqmw3SA2sA0LFmvD8EdUmFqjcXGBpcOVnz+F3w1Z+87IEpFEoGQQYbMJAJsM+87HvbwGyGCKAIqCWROlFKQgpYTi42e936vt+b4RhBtImwgKSHCgjQYoquMbWJ3d5/v+LYf4Yd/4NeYzTYpNbGTbAAT0gp7opBISdAoAmdCGygkiZlqcMSEaMyGNacc3PaX/8A3ftzn8aQ//jtyMq01ZqVggx2koQm6AhoHEtG/5sswe+vX5p6+MpsKAFNJUsYYcYUFKfGCpAALAATYkAIFXYFCY/No4Ppl4+aVOXPPBWa/8hdc+Iof5Qmf9q381ed9F0/5rl/hx7/k26hDAQWKgi0SYxsFmIQCiSm1YgSqmIJVuePOeyGTiEAKnIkNrU1EFGyB4fTpk4hAAgy2MSAETsbhiHd+pzfnZV7ykeTUCItaIEJIQWtJFGHEE594O1/5ld/N7bfdxc7xHYZpDQHNSZQCBFYDJSqGmEgmCIOMQoCYpkYpBUk4AYw9gRp2IgWZjfm88FZv+Sa0bExTo1aRbkggBVLQcsTAL/zcb3PbbeewoesL1khEwyQRYEbMhJhIr5nagA2z+Q5/+Ed/x0/+1G9QuxnNQgoiAhuqCm1qhDoWs55Xe5WXYT6rCBEEGGQhg81V/zYEL4BtrvqXGTAvKgEgnosAxDCOvOlbvBrv+I6vT6mJCFQmQo1QEkBIYFEiuOO2u/icz/oq/u7vn0atm4geGUBIAsA2ABKAaQmiJ9NIM37ll36Pv/7rxzGf9WRLhLBNZiIJCURDMfCBH/geXHvtCaZxhQS2AVAExnQlcE68zuu8Oi/70o+mYvrSITfIgXBiC0gQ/OEf/SXf/T0/Qq0LUkFSMBAR2AIKOLifxHMxtgkVpKBlomIcDarJaJgGJCZBSQhkKIguQG60aWAYVxwNK8YmFBu0BpsbC/7hb5/Mb/76HwLGNra5TEISpiGBCG688RpKKVgTopIGIrANMq2NvOzLvTSv8PKPYloPBIYESRAjWDiMi1iuB1briZ/4qV/jF37xD+m6nmyAAwFhUwUiCU3ARA0TJOFGkBRBAFYw1mDqglJFaRPzYeCk4ezTb+N7v+zbecoTb8cBZWoUBSSEKlMYu7HhRC0Zjm9w/Xu/BevrrmFswh20AhkJgAwyLwJhQBZlTLohEWLsxaXNZG9b5BzcJ8NsJMrIMYKdsVLPNv7u9x/H537p1/KHf/N3KCrOgrNgCnaAwDSIBkqiCAOKDtORFFImzWWZBgsJJKEAJ0gFC0oJMo0TJIGFFQgxjSMPfcjNvNM7vzn2hFxwGjMBgiwgY8zBwcC3f/uP8Nd//VRmi02m1pAqEEigmCAmpMQ0YEJKFAmaMOA0aUDGTmSQhGlAAwyYiGCaJh774g/n0Y99CFMbCAl7AiYAhEibvgue8Yy7+bVf/yMUc5phyobCmAmpERoRE0Igo0giEhB2AS34gR/4Cc6d26NEJZMrbMBEGBxMU+Phj7iZ6689Q1UgCdvcTxaSuOpfjeC5SEISEYEU/LsoQQ3UQA3UQBOogSYgeaFcwAVcwAVcwAVcwAUc/FeRhCQkIYkgkE1ghFAmCpBAKbIkSgMGG4WRhUkmGhShAumGDOujS7zB678Un/KJH8x80VNjRtd1KAUyCTQCUxjamnsv7PFlX/N9/OXfPIHa9WQmtgGQjG3uJwnbAKiYSWtawAjce3afH/j+XyNVoIqJCcJEEWlQFKyKR3jUw2/krd/ydRETrU0ogmZoTJQC06px7eljvOPbvxEndrZQE7RGhECFRIQL6ZELFw74/u/9efYuNVbrIzLXhBIBmRARXCHkQAYpEEISUmALkYBo0ZBMtRCV2kwhCIJAKAJUKIYCCIMhFEhCiHE4ZBxWtDYSZcY4FooW/PEf/A2XLu4jRESlOUmBMR2FzKQEXHfyGH005A5FogxEQdFwTixmldd73Zeh6+Zk6RiiYyrCkXgqiI7MgEhU4c/+4on8+I//Fss1JAkhDOBAEuFCcaFkEAgsUJASKRhLYAUWJEmXhimQO1Cg1jiWyYW/eBK/9g0/ynTxiMNpzaCkpulao2BKqQwUMpLeK06+4iOYverLcLF0RJpqEQRCWGBxmXj+JBHqgIJDqCZRTAwwH+Z0qznhjoNZY7kxMVutGaJwbnOL2265jl/tGz9+7x08br3maD5jCDNqYmTEkRAJGAwGFAAjESM1GmoDNaFPce2ZHZCAgp3YkCSRgWVCiYGD3T3SS8iJ4orDWAOZE0K8w9u8PjecOo5HowgaRlSiQWQgC0Xl53/5d/i5X/k9POtomTiNJCKCCNEyiQjsgqeK3CMqGAQ4RrKsoYxICcA4TgghhDxHXtDccFRaJq/2ii/DsVmly0CASk9LYU2kjJvooue3fvsPuPOes1BBCsiArOAKLogOuUMuyD0l54Q7ggCbjY0ZT3rSvfzJH/89UkES9khQsI0dIBDihhtO8+CHXo8Ek5MpTFNiGoqGmUAN1EAN1EAN1EDJ/1sJtrGNbZ4LwQsl/mMYMGDAgHnRCBAgQIAAAQLE/wRCXGZAgEAShLjCYAMwTQMQ1FrJNtImU6MwjYe8xEs+nM/+nE+mn1VKVDBM00itFQhwRZj1cICz8N3f/VP81m/+CbVsAAUboogo4oVyIgGCiCBK5bd++/f5+V/4Pbq+ooBSKukJlLQ0yqTvOpzJW73F6/KQB19HDTEMA1FAMuOwZhj3eft3eDNe4sUfSZsaoUKtlXEckUQU4UgUHb/923/I7//hn9LVjtYaq8MlzkYpQWuN1hoSoMTiWSyeSWAw9zMIZJAqGEBIIhAAMs9DgLhCQGsjq9WS1WrJOE50tef22+/kwvldbJimiQgB5gohCdls9DMWsxnZTGsNlcBOZMATN994DY965INIQQMMIAFgBIhQkA3aVPiJH/8FLl06pJY55rk4sA3migycwimuEGljQxoMyACCUhm7wtQHstkh+Idf/0P+/tf/mI3ac4WxjRDTlBQV+hSqFaLnpld/BdbbcyYA829wgOsSYiATGj2mEE1sDI3t1UQ/TrRhpG3MWB/f4u9u2eZ7D2/jB+59MndsdGhjk9VyoPY9UQIEYO4XEdQoAKTBCev1msyJUkxf4RVe4WWJUiglsI0ikAJJKCBbIxPuuusuagSlFnBim3QwjY0bbryGN37D1wMbIYzp+g4AZwOPTG3NuXO7fOu3fje1W5B0wAJ7TsSCbIVsha7OaROUqNTSgQvZEgnSSZsmaulo2WjZkExUsBpGSAUbJNGGicW859GPfgQYwJQSOE1EIaKQJKUWhmb+8I/+jIiOTAggEDLIQgYSMJcJAQLEFaZlw4Y//4u/ZUowBgSAMVZiGibZ2d7g0Y98CM6GbZBRCDB2w07AgAEDBgyY/9/MC0HwQpmr/gUCAxLYBsAG28hgnq3WAlnITNITRQU5ufmW03z8x30Qx49tYRrYFImqYMyRKYM0jNOaWis/9hO/wQ/94C8BM6YRREUSYLJNvDCSkISdZBqpElH5oi/+Rm697V4QTC0ppSKMBKUG4zQiiZsfdD1v/KavQVfEYrFgmpZEgHPkZV76obz7u70VzoYIIoLWJmoVdtLaREby9Kffww/8wM+wXk1kNoIAmzYOZEsiAknY5n4WWMJAimcxJm0gwACiSIjnJECAzAumBiSZjWFcM00TmXB4uGR/7wBsIIFEEjhoaiATJBt9T18CZyMkLnOS2bAnHvHIB3HdmVPYBoEkEmMATNqkk75Wfv1X/4g//7O/o+97pglAPA8HWODgOVg8W4BAgpAQIEM0kCACtFqj/SN+9Ud/geHiAXOEZFwgFUhBSBTDgBjXybGXfjR60LWsZgUQNs/DNi+IPKN6Rhl66nqGW2HqzHq+Yn9r5HCRuBYONub89Q1b/EK/4kee9Hj+5sIl2tZJjqJntxnNZuTYyDQgQIAA4YRsAdkRniPP6OqcgiBXvNzLP5pXfMWXZhzXSACmObGFLTInogSr1cjf/vXfE1TcRBQuSxdKCV71VV+aU6c2WS1X1CKKRGaSmUSpYOjKjG/7th/kttvPoUiSCWJN7SdaO0QxEtEY1isUib1CSoQIOtwqQU+tc6YpKVEppWAapmGSK0xmEiq0NnH61Ake8YgHMY3JZTZ2Umsls2GSKMHtt53l7/7mydSuB/FvYov5fMHj/uFJXLhwCWwiKs4EjGUkIzeqkoc++HqimFIFADYAtpHEVf9qBFf920gYAHGFsHlOEkJIoAhQAsKZhJISybw3H/xB787Lv9yLUSJRMwLsBEBKpMBhKMHP/vzv8bVf912sxxFjENhJRIChROGFSZvMhgRImKCUOXffe5Hv+76fZrluRAfTZHBBNFqbKCG6rqPvg7d889flIQ+6jmka6btKG0eOH9/kIz/yAzi+swCbUICNSWyQBARRen78J36Fv//7p6GoZDNYyDCNA6vlEttEBHYC5tkMgMwVAiGuEFeIEgUhxL9OhIgiooCzMQxrDg72yNZIG2NKLdgGQIABY4QIBc4EQ5Qg00hBqKOvhcc8+mHMF5XEIHGFsYwDLEPAhd1DfuiHfpooc6IEVgLm+RPPJgBAgDACAIQkJCEJKSCC5oYFVTC3edpfP44//7U/YE4h3WgyE0CpTDJjl4BBQqe22HjJB3O4EEZg8dwk8YIFzoAmagZlgsikOFFXONjoubR9jCd1M37s8CI/sXeRJ8xn3L21zW6/YFRPoaOkEIGo4Aou4IJcCVVwj1uPswf3KMWwXnLzjdfygR/4btxwwykiBBJIiCCikNlQBCUq//D3T+QJj38y836OFNhJ5gQEi40ZL/uyj6bUStcVcGIbACJAoAie9vQ7+eVf/F02FsewkygTESNtPGIYDshpRVFj0Rf6EDQzrtaM64GcJkoULssAB3JgC1s4QSooAttIAgvZXHftSY7vLMicEMKZKAKAtDBg4O///knsHwxEBCBA/KvZlFI4e+4Sd95xDxaIggApsI1tpEAKbrnpejY3FkgggUmMAZDEVf9qVP4FkgABYJurrlAIG4wxRhJgAMAIwCZt0lyWmYiGlESYS7t384Ef94G8+Zu+Dl1XCIGAbEkETC0xQBGOwm/91p/yuZ/3DaybiJLgiVo71us1s34OCJsXKiSIwE6c0JceO9nY2OKXfvH3ebVXezle49Vegqo5pUDLNbV0tCmRGnbjppuv5Z3e5U35tM/4WmbzGcNwxJu+8RvxKq/8UmQ2QoGdtDS1q0AytkZfe/78b5/M9//QTzNlAYJSCq01SiSZjcnJei36vicisJPLDKSRjQBIxAMIbDCgKCBAQgLZIIEFmOcmwIAw6UYgShWZgJJSoZ9VJMiWEAIbZELChgTGaWTKRCFaa0DBABQWGwse8pAbkcEYAQiwEUAEzkZE8Ld/8ySe+IRnsLFzipZGASaA5IUz9xOQiGcxgJCNbTKTqEIKJiWlihgav/YjP8drvuUbEAsY06gGU0tcxIToqTiSstkxe+zNXPyNjuN7a0KCNAAK8S+xEpSM1ag2uvVEPyWeRPMGd+0c43fX+/zhuXM8Y6NnNTtGUceRgCzUqVFlaqmM0wQICSRhGxlkCEQphZZJtoEpD3n4w67nMz/j43m1V3lJSghIEKRNRCCDBC1hNTR+6id/EbfKBHRd0FpDRRCNa645wSMfdgttHIlqVAokCEgZu1Fq8Ad/8CecO7tHP99haCvWqyWRAzfdfD2v8Iovw4u/+KO59swpFos54ziyd+mAW2+9i7/96yfwuCc8mXPn9+i6DaILgkKbGqVWUFBCDMNAlAAgFEwGC06ePk7XdQCECk0gmcwkopI5IcGTnvhk3ABM2ggB4l9DArtxsL/kvnMXMNCmJIqwhWRAyBW5cfrkCbZ3trlweB9EBYQAA7a56vkREpfZ5rlQuerfRBJOYxtjJGGezTYgHqhEh0ojmjnYv8S7vPOb88Ef+h7IA+HALYkCXS0Mw0jfz5EKh9Oav/q7p/A5n/ctZGyS05JCRzrJbPR9h81lEYXWGs+PBBRobUQKSq20lmRLquBwf+SnfuyXeIkXexg7GzCfLzBBpiml0jxRSk9r5m3f9g35kR/9Bf7hcU/hMY96MO/0Lm8CkWCBBIhaC3ajkUR07B+s+ZRP/WLOnT9kY2OHNjbaBFUFGCgCEMMwANB1HZIoRRiDDIJACGHAPCcDKLDEs0iAQZDiMvEABgkMBGBPJEJK2jhw/Q3XcPqa4yBwiqBiDDayCYkELh7ssxrWoBmZhkiwaTlx8tRpbrzpeogAAxIiEVekjWWGBn/wh39DUokyY2oTyUQAEEDyLxIgwGABBnO/RJh5VMbWyAbRFdYxMOtm3Prnj+epf/kEHv4aL0E6ySacDWogV6KJdYJmlfnDbya3t/B9a2wjxIsqKfQOhm5ivTPQT8k4zdnTJreWTX7+vgv8Sh4wnjpDNrCFaxAqdC2pVTjMNA7UNO5AEmCMMUaI9XqfwY1xXHPddSd4x3d4ez72Yz+Ina0Zw3pNZqOUgtNEBADOiVJEa+ZP/uQv+dVf+wMUM+Ybm0wtEYUIsxoPufmWx3D6zCnqbAZtpLWGVHEIbCy4dGnJ7//+39B3W0zjQLYVj37EdXzoB747r/Ear8LJU1ukG5YRJhwkRq5YcMftu/zkT/0KP/7jv8Std9zF9s4xEEzjmlIKw5R0Xcc0NSRjDAAhrrnuNP2swzZQQMaZmESqSMJpbr/9NiABgxNUeWFsI8T9JKEIBKyGibNnzwMmW1KKEEGJQiCcIm0WmwuOHzvGU2+/izrrkLhMFNITkrjqOUk8iyRs8wBUXijxQJKwzYvG/F8mCQPGyGAAhAySEEISIrGglGBqDWdjHFe8zmu9Op/1OZ9IaCIIgiBKoeVAYkqpDMNEKcHTb72Tr/rq7+a+swNdF2ROlJghBSLIZiK4LLPxgtgGm1CgCNwMQJRCTiMZ8Gd/+rf86R//NW/2Jq9OayNEIHGZZFoz2UzfFz7jMz6WD/qgj+bN3+x1efCDbiBzou/mZDaMwMYh3ETmyA/8wI/y53/+9xw/di3TmKCgRMU5QUtQIgUSTNMEQCkFKRBgG9lAAhAStjACBIABQshCAE5SggRkJGEZDJgrJDAkSQnAIJsugoGJl33Zl+DUqZMAlCikG5JIJ06IElhw/sIFjo6W9PM5CtHahEpAJqdPn+DYiR1KCZwiJDCXGbAbIC6cP+Af/uGpbG+fZBgaSfBsBgSY58c2kgAwIAkhBIQACQxGrNVQCDWROdEV6JpZLc1f/MGf8LBXeTGiQE4Ts1KYmjFCKbqotAIbN1xD3dyGPI8QxkgCAwLbhAQGCwwIkEEx0TWxbsZZONrY5Fw5zl8djfzehbv5h2oOjp0kHXSGQHSjmRghDC2RGlEKruL0qWOcPnWCTCOZiKDvOhYbM2686Xpe7MUexSu/8svw0IdcjzwwDIdEdEgVY1ozpQTj1EiPyMFtt93Ld33Xj3B4NNDNt1kt19S+wwCIkHnkIx/MsWPbtDYx7wptnJCgtQkK2MHTnnGW2++4iKlsbQVv93Zvwru+21tw03WnyEyWRwdIQRqg4NYoVbRcUbvguutnfNiHvT1v9havxg//6K/yMz/zK+xdWtL3PQbSprWGBAJsIwW1wKlTJ6m1wy1BPJMIQWZDgnFsnD13gdoV7CQicIIxkrifJABsAwDmgaZsdBE44b57z+E0pVRMQzLpRhqgEBFsbM45efoEmQmALWwTAiGuegEEmOeHygtlQNzPNi8y8Uzm2cSzmSsMiP84BgQIMP/xDAg1gwSYiphkKkIkGcAUSAlKbGCaqF1FEi/26IfxMR/1XixmjTY1os4hk3RSFNgmDVHE2Qvn+fqv/V7+6i+eiGKLsTWi9JgEhEmkwDaSeKEksAHhZrDAYEMUYYuDg4kf+P6f4pVf8WU4dfIYJmmYEDihRMFO2gQv/dIP4wu/8GN47KMeSV8qRSZbAxmUiAKNy/76bx/P93/fz7K9tcPURkzFDoJGkYGCnYCRQILWJtrUwIUohbRBIhEFsI0FJoksOBojAieOSghaMVJBFoFBBgEWSmMbLACidEzTmlAgCuv1mgc/+Hre5E1fiyiBbVpORAgDVqCABKYpecoTn8rexT2On9xEJamqNALGJSdP7DCvFSaIApJpaSJEZiIFafOM2+/hvvO7UCp2IjWcATTAvCACkLANCBGIhmWCJDGWkEUoIGCIZEMgiUEmcuJ4P+OJf/l49vaPmB2bMYuObEkpYsBIpnMwAmVnh/mxHYxQgDORQRYEWGAgCEzSwhRDpCDFCNg9bZjzVAq/Ml3kd9sh53fmjL3ocklJYTrkCmEqjcSsKyRBJZlLvNEbvzof8H7vQqk9URrCzEpPNy/0XU/XBXKSrdFSQMEyLoETShEtJ1QMDp7+9Hv5iq/6Tv78L58M9NCSrhRssEYUC7pSeeiDbyAi6SzcJhRBeiQUWJWpmac8/Wmcu3Cem2+5iQ/44LfkDV/vZZl1PcM0goWiUEohMslMulnBQIkCEi2Nmbj5pmv52I99N17ntV6Gb/nmn+BP/+LvkYJaKq0BJAikoOXIrBPHt3ZIAhUY3agUbGGSkLHh0uGSs7uH1L7HhrQAIfEcbAMgAAziMtsIgYJoQfPI7sVDPEy46xmddBaOICRMklmos54z151iGNbMFttYYMy/yOLfzzybeMHMswkQV5j/DhaXieeLyr/ANtj8q1kggAAMAAgskHmRyPzrJRBgA+I/im2ezdiJSbAxBswVwoYSwgkSSCCZmcTJ45WP/Ih35cUeewu40dWOzAYYYSiFbI1U0vUznn7rnfzO7/4OtW5hktagREfmhMQDGDt5oQxGCIAAQBgFpBPoiBL81V8/mR/+kV/kwz/y3RjHEQmMcAYGBChgGkZe97VeC2cS4gECe0QBLcTFS0t+/Cd+m3vu3aerhbElUiNC2BN2QwFygERgnsUmpwaZuDVskIS5wkDpKk4xthHVgrMBYIMzgIoU4ImkIRWkAE9kMyGICDSKEnNQY7lasrFZ+MiP/3Ae/PAHMbWJWgICUsIYQqiZcVpzcJT8/d89lfV6ZHf3IqWKrc0tStexGlccP75DV4OWE2EBAoQNEICICO65516G9QgU7MQ0wKSMeCHMZZIAEJASgZkErQRupk4wVmi1kBHUZVAnSBkpEOLcbbeze8fd3HjioQxARlCUlDRGTDKdBVsbdNee4KhPNh10LagNSMgCESIFg0yvoMuJxBQKk2dcOl65tLHgN9vIH1w44PYwu8d3WJdAOTFrUA1DJFOdCBeEQEZAIAJhknlXOHN6m4hCxIQIiisTBmCaJgIjgogABxKASQZaE7XrOVit+L3f+0u+/Vt/hMc9/jasQmoiM6hlDmoAhM181nPjddchGyNaQkQgCQC3xJN5yhNv5dGPuIlP/pQP4dGPvJmQoBlKwQhj3AwIBBMQFrZQghCScJoieIWXezFu+Oxr+fbv/GF+5Ed/ntn8OFIhs2BMZqOrHXhga2OGMCgRxhgkRGAnklit1hwtVxjAYECYF8Q8gI15Jot00oDD5ZJxatQKNQJZyIm5wkpKVI5tblEswiINcmASW0j8JzHIgAGA4AUzVxgQILD4ryKek8wLQ+VFZBtJ/KtYgHgeFgAoAQDz/DX+9RIwSODCswkw/1GyJRnGBhlswAaEAGwcYENILA/22b90N1/x5R/P67z2y5Fu4Eo6iQhsQKI5cQhbrMeRl3/5x/I2b/uW/OAP/Ry19oQ7xnGklgDMczIvnJAFMvezwCS2SCVEoLrF13/T9/Hqr/3yvORLPhxnQxYSOEEhcDLvKuv1mr7vAYgoTNNEtkbtKtM0olr5sz/7W37tV/+EKBusV/uUWpHAOSElyCBhBEBBPJtRgm3cEjCSwEAAhtYmcKFEx3pI2jQSswZdUlqAIcKYJLJRAIVxSbCxkvRIGRashyOG8YhTZ47xBV/06bzBG74aU1tTVYDAaoAxgE3LkdIHtz7+dh7/+KcTEYzTkvW6kesj5tvbKMzp0ycpAitQJlISNiKwISikzd7eAVNLhtaIUkkbxGXmBbO4LMyzWJAtSZkswcxBtzaSWWfiKmxQQrHAUCJYXtzj0j1nufHFH0orgILWRnpDKpiUbLXCNJ/RnTrOKgKnICAzyUioJsMoChjGYWKeAgdTmvWZOY+7Lvj1e+/gd9dmffIG1JJpPKCnMBKsCzQgBWGwjWWMKCqAwA1nIbyBWyWKqGXGNJrMQjKgEDUCZ9KyIYkQNIvMNaVCTsHv/+Hf8L3f/xP8zu/+OTl21NkmzSsMdH3HNIxEiFDQWmNju+OG687QEQBMNlLBNgG0bKwOl7Sc+JiPeU8e/Yjr6RiQe4hCyyRCKEESSOCkNZNOFEISYSNARYig5chNNxzjYz/mvZnaku//vp/nxPGbGFuj1kqzwI2+Kyz6CjSexVAkUsI2ILCwAYJmAwGAMC+MbZ6DIVNkwMF6xZRJQQSicYVkHAaDbLYXG9CMUpBGgBGigPkPJMAAIAMGDCRgXjQGAmRw8D8QlReRJP5tBAgwIAAg+c9lQDxbAOY/kiTCIK6QBBKkkIKMRjSjKLSEG268js/9wk/izd7y9WltpMSc1oyqaB4JCgC2iRKIyjQ2Bibe7/3fmac89U7+5q9uhQhqrbQcsANJ/NuIKwxqZCvUfmKaRFFhtTbf+E0/wJd88SeytTkDc1mESIydTMNIXztIoxDr9ZpaK10t5AjO4PBoyY//yC+wXB4xmy2Y2gCA09gGjCQeyDaSwDyL02QmGGwjwGkowi0pEUxu1FKYxhWRgUYoFk4TESCBCsK4NUjTy9QSlKiMi5FbHnojL/1Sj+Hd3v0defEXfxgw4GwEBWcDDBICbKOANsEf/sGfc+ed9wJCbkTANA0cHuwzTktm8xkB2ElI2CAFABLYZspk/3BJ2kgmPWE3CoUU/6IwSMI2tsFJUWVYjxwul5Ta03miHybaukEEWWEkIUyZwAWw2dvdIwykiQBZCGOAEAWTEcy2NohVoafhYlYbZqqgCpDECLOjBAUjwRBzdk9s8VezJT9zx908IQo522HV9qkEVDGWiUCUCcIFQoC5TCAJGUKBgUZjPa1RTVCSEqoF2XRZMMaZAEQEAMmEwyh6Hv/4p/Od3/b9/Mqv/D4Hy8a8P0437xmmFZIRQeZE6StYSME0jpw8cYpj29vYBomI4H4RQbRGOnmFV35JHvWYhwBgOhwTSdKVSrYEjBA2SFCLkCuZiZ1IwjbORJgSHenk5E7Pp3ziR3HP7bv8/h/8A/3mJs4kojKOI1vzjq4WCBEymZBOwgGCUICgORnHCSRKqbTGv40EAATjOJFpADITK3gWCZyETRcdkaYgDIAwDUnY5j+OAAMABgwk/3oJBP+ZxL8Zlf90BgwIMM9m/nMIEM8p+Y8mAAnEs5kHEOlGREdOjUc+/GG8zEu8OGMbCQq2iBqkR4S4nyTcDIYaBQluuO4M7/Xub8sX3PqNXNwdaTkB4l/PPIsFCDAAJQrOEUlYyebmNn/yx3/LL//y7/G2b/sGGOi7wjSOSBBRQSZtFMI2pQQRYpxGQh3dbIMf+8Gf44//9O+o/YxxmpgvFgzrNa1NKMAWALZAIB5AYBsh0iZtbAMgAAK3JCQAJOGceO3XelVuevBDqbUCARRCgdUoBaIEpQSdxLx0bC0WLGY9/faCm26+iVMnt+m6IHNETkKVFIABQEIWmYmi4xm33sEv/OJvMKURFecExSABcLBaMraJIoEMBPezjSTASGK1XHF0eMB8cxMBJQI3E7xgAswVtrlfhBhWA0cH+9SjQy7Nj3NiYwaHE/M1OCamqGTXkJPOgTPINPuHh9hGLVEmnQQJCghEw2QVZaPjQBACRSNLohAljUboRuinwqUuODy+zV1dxx8f7vJHu0c8Zb7N7vY28wbNE2OI0YXqJBBCZIhWQIZicAQmiTSBQEEDJpvMJEN4AgFJAyf3k3gWERREa8mDbr6O932fd+Mhtzyc3/itP+XJT72dHJaUIhSBMQC2kYQkxmFke3uL0leQCInkOUUEx45t8aqv/NLUKqYWRClYBgljSgkEYOMQCFprYAEGCwS2iQiEyQSpMI0DG4uOL/yST+dDPviTePyTbqeUGSjouo5sCTZCmAQMCIAw2AYJcUVmIgESsvmXSMI297NMBtjGCdg0EkhCBQG2SRkkwoATSSABYCdG/MczzyYAIADzrxP8D0blAWzznMS/j0FcYR7AIAMGzH8sAQKC/0yhICVCgSQAEGCwjWl0JZgyCUTXV6AhQwmwJ0gIhBQY80BCkIao4IFXe7WX5K3e5vX4pm/4ITa2TzNOAxGQae4nCRBgXhBjxPNSNOwKGoGg2bRV42d++td5hVd4cW666XqmnJAMQCZYQgJsJAEmszG1RumCJz7xDr7jO3+KVAcEjiA1UrrAEtkaEQFA2lxmnoMlCIG5QuIyg0LYIIk2NVRECF7/9V6bNxTgBAEIS6RNCZABQWIECHCaokZaGLAbJURmhwHCGCDBmTjFNE1sLuZ8x3f+CE98wtNBM6SKU8CAEc4kSuHg6AinCYmg0LIhgTEAJokoRAT7+/sshxW1zpjNembdHJMA2OZ+kgCQBDa2sQ0SkpiGkYODFev1mpoDd7UjrtvaYT4MFJvFaJYzMwWoGQhqK+BkOQzYUEsBGwwykEY1ONJEKeC+sKxQETNBTXAz/RSUoRBT4agPzt6ww1/MB35v924e3w0cdidZzjaJKVgxMrdoaYggVSAFFhIok0IiFRwQDiQRQAJIkIBFccEACuwJYSSBgyuSK4QaFImt+ZyXeMzDePTDH8zrvd6r8OM/+Zv8xE/+MqshKbXQcgAKpczIbDghM9ne2abrKokJBJlYBonWGpIJknlXyAwcyUSjRkfaXLx4xNl77mP34kWwWWxucN2NN3D6zDEiYBwncBAKmo2dRAhKQgpFITO55ppNPuhD3pnP/Iyv5+hoxFQQl01TI52AEUIS2NgGwDYAEUIAJKLworDNAxkjAQYhDBDgEmSKAGyDhAAwzQkhjCFAKUIinYj/SOZ5iRdOAIABAPE/HJUHkIRtns2AeNEZZHAAAALzTMGzJVigBADMfzwD4j9HYgkhsDCGbCiMCMJgBQYCIEyH8LSixIJMEZEQE85Ca0YYA7UGzYkkbFAmUYL5ouMDPuDt+Mu//HP+6I+fwWLjGGbEDHRdT04JFiAs84IIgQUAJAA4SIMEEKAEBenCX/7tE/nFX/wTPuAD3wbHQGZHwcgi3JgUVAVJAxshVIKWwbd8x49w+93nOXb8BMN6QARCROlQglsiQALZYPE8bCYnIREIMJdFAA1J2BAFjJEEmpACbBBgECBBGERiQ+GZDEEgCbcJCXADiS56Wmu4JaX0pAVNlNqo8+D7vvcX+dEf/jmiLHAaNIKMMlAk9kgdYdg9oEXDo0gShUGABSkEFJuTswUlxTiMHB2tKRLzfoPZRkcphVo7IgIAuwHCBABRCgDTNLFer7l0uM8wHrEowdBv84zVyOmNkZtPzdD+QCBKSygBKeTAmpCDokKSGCgEGQbMGFDTAPQEimC1UVnkQDeZ2SimaUDrnpYz9jcX3HNmwa+OF/mNvbM8Y9ZxtLlDnTaZTWKejaEmQwUBs0wsQUILIwlJGIFEScABAgswGDMCzUkqkCrpkaCSnlBCBEiBA6ZpIhA1RDgggWKih0c85mY+5ZPeg1d4pUfz+V/0Ddx3/oCInqIZOQWKRGGGYU3Z2qIvIj2RDiyusJFEa41SKgZKMXYQpeMfnnw7P/pjv8Cf/slfct+99zGsRqRCFHHsxDYv+3Ivw9u99Rvzii/7WKonpmFF1EJRRWkoorkRCgrBtB55lVd6aV7jNV6WX/6lP6HrJrL1ZEum1ihRmXKNFNgCQAA2IVFKRRKhwE7AvCgkYRo4AAgLK4moRBohLBMJwiSQgk5iyokWQZNp2QhDJrgIOZHNfw5xRQLihTPPyYD4H4wKYBtJ/IeweP6S56DkP5XFfybbEADiMhsjkisEmOekWNCmiYiCEW6FiEDRABMSJghV2jRRShCYyTAOazY3NvjKr/hC3vptP5iz5/eZzReEg8xGGhQgJaT415AECDAABgQogmmEn/ypn+d1Xv8VefCDjtOXCiGQqBE0Q2biMLUUxrGh2vP7v/fn/MZv/B47OycY1gNd19ESZAFQSsHumdpIpAHx/EQEKZANGMyzCDDPJkAGBLQGgAELwiDABmMMSAIAC0jSExBEVOzANuMw0fU9QWE9TEQxXReMk/mVX/49PvMzvxCoRFSaQQqiiGwTUhAlqLVx/twlhjEpUfFkFABGBFcIYY6d2KZUMaYppYAnVsMhh6uJUiq1VmqtdF1HKYVSChFBa2YYR1prjOPAMK5pCbUWmiHVMYV5xmrJrHacns2p6wGt1tADEVimlIJobCzmhESzKQoGJgoiMLapCqYcyKmxtUq2GvQtiLVp8wUXT3TsHz/JnZhfP7iP39i/l6PTJ5j6DdpkekZCEAVCpiAEhAPLWOIyCQNSgCCBgpCEJByipKnZqBgPE4qkRCOnpPQBabKNuEHtKrNSsCEThKkRjG0kukJryUTyRm/0mpy+5ho+5/O/iltvPYvToMROWhsZx4GoFZNgIIQA29gGwIaWiRFJMk7wPd/xo3zLt30/Fy4eULsNaplRYoaAUOW2Ow94+m2/wc//7K/xZm/4anzSJ3wwN910hvW4JgAEOTVqrWRr2Enf9VjBG7zea/CHv/93HK0nCJEJy/WadCKDBAZCARgDjiBKZbEx59zZfYygQEjYiSQAbCOJB7IN4pkMBmQyk74rIGGbiCAzMYFC2AlASiyHAdWCJSwDJjP5zyMwIP4vIgAk8R9HPAclKEEJGDAoAQAD5gULIIAAAggggAACCCCAAAIIQID4z5YSCaQgAQsMILAgBeY5tWZKLSgSZyKClslyPXHpcCAVpKFNSYmC20jmSFCYz2e0qXHm1BYf93HvzfZ2IdsaAGegCCTITP79DBip0PcbPOO2e/nBH/hJZt0OBuwGJNkAQYlAQNpIwd6lI37mp36DYRCiUEuHnUgNIrBBUaldT0SlCRKBg+cmAgADmcY2zQaMZSyezSAgEuQAByBkMEY2wkiBJC6zAGGukESbGk5hQ9dVckqYoHZGpXFweMgv/tLv8YVf9G1EmdPPNpkaRCkYaDYWZJpMY8N9Z88xTMY2SADYXGbANk3mmutPs7E5R1FxmpCISKIIOxnHgaOjQ3Z3dzl//iz3nb2He++9h3Pn7uXS3kUOD/cYxzUBzGrFDVoGgyrDfMY9AU+Z1pzvKjlb0JU50YA0BeM20fXi2M4WUiAJMAAi6FpBTUSBqU0Mh2sywE4yoakw1Tn3Hdvm9+rADxzcy6+3FbvX3YT748S6sNF6ekZcRsYy4TA1g5IFECAkIQkACUAASEEKDKS4zBKXDva5+96L7O4fcfbCHvecvcR953e5697znD2/x2rVsCvpgtxBE1EKkmleEwHTMBKYUCFzzcu85EP55I/7IG64Zge3AUjsxjSOGGMbECBscz9JAPR9j22MuOe+PT7tM7+SL/uK7+bgoGcxO0HXb0HpaBRcesYGtcyYz49RupP87C/8Lh/4QR/LH/3p3yPNAIOEJDKTtHFAeqJgHvOoB3HTTadpKaYcGA27h4c4E2wwlzVMCpqStNncnLO1ucnUGqX2YAEgiftJ4vlygBJkIgCSADY359RakUEIS4REsaAZqZCI/YNDKIWUsQwYAeKqfwOqAAwIQACAATD/WuI5GQAwAMiAAAMA5oWy+FcTYAHiP5IkHsg2RiTGgAELbJ7FAgPimUrSDDhBRiqs18lP/tRv8vgnPYWP/sj35sSJDSIEBIogSIxwThRBZuMN3uCV+ft/eDI//uO/SmsFCADSDUVA8nzZBkASD2QbEGCEMZA2gYCg1jk//3O/yVu8+RvzSq/wKHJaE2HIwE5sowhaS0KVP/6Tv+av/vIJ4IoNEJhGKimuWIEQEZXaGSaRLUknMkggCRtsgwCDLWywDRhsLAAjAwYBlrEECAcgwCZtZBDm2cSzqJKZRKlkjkQxzQkSQiBxabfx/d/3c/zgD/0cd589zyw6xtZwQHoCiQiBjQhsM1vMue/sBfb2DlmcPg4h7mcbGywQcMNN13Py9DEuXDpHULAbYAQgIwQSSNiAzf2MAHAak+CEEE6QhKNw0Il7RmjTEStVTs87ulop00i0RqaYLXpOXn+aQSILxNgoUWhhahN9M2NnYpiYLhziMK2YYREc9Qvu2Zjxx6sVv32w5DaCo8U2U4PaGkpDKeDGFCYFMhSusHgWSdzPGCmwAZsUkIYQduFP/uKpfNpnfwOkMcE0jWQDhdjenLO1OePGm8/wqEffzCu/3Ety3XVnMIk9UGQyGxEdIGoFUoTgVV/ppXjf935bPuMzv5bNres5HA7JnJDMNE2AAPHcbGMb21zaO+Abv+mH+Llf/H2i36TQUUmSRCHshrPhTPq+Mo0NFCw2j/HEp97L53zeV/MlX/xpvPiL3YJtJOFMCAEiW1JLcP11J3nxF3sEf/e4u1DXmFKcv7gPLSlREJAAgsQYcDYWfeX49hYyyCJSgDHmBZHEczISOE0JsdiY03VBSKRNAgXApkSQhpbm4HCJJCYaSJCNCNGSq/71qEIgnoswAOLfRQYMmGczLzrxr2bx/BkQ/1ESIwCbJAHAYEA8J3OFNSF6QEwe6UrH7/7Bn/It3/aj3HfuIttbG3ziJ34A9hJTkDsA7MQkQQHBYt7xHu/6Vvz93z6epzz5XparRnRBa41ShBD/duYygwEbutpzeLDPd3/3D/PSL/mp9FVkGjBS0NLIYMGUjb/7uyewu3tErR3TNFFKAIFp2EYEADaU0gEweiQNSoMMgCSajSSMMSYBYyRhGwwYDCCeJW0IsMAYYYSRoQgkgUWKy5xGFAxYhoBxmqh1RqmFaTK/+3t/wzd94/fzd3/3RKbWqLWj2QAogpCwk9YmainQIAWzWrnnnvu45677uPbkFooeBLYxwgIDaXPtdad49KMezJOfeC9dJ5qBKIjENra5zAYMCEnYBkASAKKQOeKoCBM5YSBVWPaFO2PN/nrFqVo4M59zPOcc74Ryxs5Npzjz4BsZQyhBmURURoxCdGkGGuVgxXjfJTbXQZvMheMbPHmj43d2z/K4g4mzW8dZdz1iojLRIqETZGNyJW0SCBlLXCYghUI8JwHCGAksLhNBlODCubPsnr2XNNiBVChRmEqjTSN9LdgTXWduueEM7/1e78qbvflrMu8Dk9gQCoxwjhTNEdDaijd/i9fl537ut/mDP3g80ZmoIhBuiTMBIQE2tpGEJGwD8Ed//Nf8yi//EbVu42ioJbREKUgjQUQQCsIiLCgT2Sbmi+Pcett5vut7fpTP/PQPZXtzRnUBhAFJKAIZFrOOhz/yQUxtYLHRszwaOHv2ItPYqLMObEDcTwJsuoCbrjuNW0OGKmgG88JJwjZgbCMJK8HJzs4mUYJApI0AZGxDBAFMQ2P/0j4RhZQJjJ0oKmCu+lcjeAEESPw7GTCQ/LdSgvgPJQSALa4I7meBeV6iZ2oTCZSywd/8/a18zMd/Pnfde4l04eu/4Xv4/d/9K2rpSTembDgDNCEVUKNEpajnwQ++lo/88PdiGveZzSt2I5Rg8/zYBsA2L4htni2AAIxpRPT83d88kd3dS0RURNBagxCSAHAKnBwuB1ozwkSA0zghFNjmfrbBEKp0XU+tHS4BgAAQkggbcT8jQBhsZJ6DBQ4RBtKQhgRS4ACL1hrZoLXEABKEaE5qX5jaBAqiLLi02/j933scH/gBn8Z7vsdH8ft/+FdkmmyNoNB1PQaQGKcJGyIKtjEmJCY3DvYPuf0Zd1CqsM0DGSBEKJh1wRu83quyPLpIiUYIpjYhBVIgCUlEBBGFiMA2aQFgG1sg0dU5NFMFPY3ipETHUQv2up77tjd4Uif+9HCPPz884Am18KRc8cjXfiU2rzlFZNBZVAE2SLQQLaBME8P5iwx3nScPC23nev4+Z/zkfbv8BskzTh/jQgduS4qNmlEKt6TDqIhQUAEhLCCELCTx3CQhFSSBxPPIgjwjNCddSIupNZwdzgXTWIEFrXU8/en38Akf9xl87ud9LbuXBoYWdP0GJrBNLZXWJqacUA22tzf56I/5IPAh2NRS6GphtTzCmUiJANtIAkASAEdHa37t1/+Q5dFEjiNujXBAgBAlOqRKm4wtsgEJtIINkxtp8Sd/+tf8wz88GSmwG6QBQYjL0ljiwQ+5mflGYEO2kXvuvJf1esA2trGNbQBsaJlI5uEPfwjr9QrLTG0EjCTuJ4lnkQGwzf0kk22i1EIp4robriOKEIAgEBYQIp2UCIaDQy7cd46u67GNnRRBZiKJq/7VCP5LiP96wXMw/+GEkMAI8WwCwNgGhAEkshUiCkj81V89kQ//8E9nvQ66WU/XFxbzY3zB538NT3naPah0KAoqlctshBjHASEgeY3XeDk+6IPei8P989QwXQ1CRhIAYJ5N/IsE5gpJAEQIgEBsbW5TauV+UQJbgJGEBETQ9x3QAJCMAiRwCgHi2WwDUKJSu0opBWPSRgIkLhMgXghjAMHR4Zq77r6Pu+8+xx13nOXOO89xx11nufuuc9xz9wXuvfcie/tHqCvYiW2MsZNpakQEINar5Au/4Ct4t3f5UH7tV/+abrZFPyu0TKSCMOM40nUdALUURCACW0hCBNis1yN/+3dPYLUacSY2gEAQEgIEyMnrvNar8jIv/WiWy30kU0rQWsM2WODAaTKTzEQSEUISIABskc10ped+wkxTojqjqefI4rDOWC22ua/r+LvDfZ683uPRr/7KJFAz6S0KQbYGNk3JGCZasjx3iaO9I26/5Rg/xSV+au8Sf1s2OL9xkvOCqZo2T6aSROkJOkp0NAkiKZEUTAEEyCCEEM9NEgCSkAQC2xhjJxTjAqkJdSa6JPpG0Fj0hSAIF9oQ0Hq2Ns7wIz/4C3zLt3w/oY5pTJCQgBRRTBRjmaPVmld4+UfyKq/6MmAAUWvl4NI+mSYsACQBYEOmsWH/0j5Pe+ozUJioJiikA0koTMuR9EgUEyWxGyqBXKhlhg0Kc+H8Ln/5F4+DBtkSZISwIRSEAghOnzlFP+sYx5GuVi5e2GO1HkEAIgRgZJAgakEBj3zUI+nnMxSgAsbYBsCAbZ7FYBsAY2xjgwEV6PuO6645RS3CGJsrnKRgbImcHOwfsbt7iVIrBgwIkZlY/CcxiP+rqLZ5YSRh828k/vskz+Lg30MSzyZAGCMbDCDAIDAgIGTSBiq2sQ1uNJvHP+HpfMkXfSO7F9Z0s4pJDMw3Ftx22x7f/R0/ycd93Ltz4tgxWiYRFTORhihiyoGIoOXEe7/PW/GUpz2VX/ql32U224ImHAYMgCSuEGAgAbBA5jkIYQkQBkSSDkoE5BH99hbdYgaeMEFJmEpiJXYlMI2g1h4scjIqHZYxJpSggs1lkrifbUKFWT9jDDNNEw0DAoRCICMgEK0ZKxCJo+I2oOiQkr/76yfxWV/41fT9JtPUcAjTEElRJQge8fCb+MzP/Eh2tuakjZmQAhCSsBuzeeXd3u3tePzjbuPJT7kPKkxNhBILTBABmYmAtAFzmYAIwtCamRD/8LhbuXDxgGtOd+DAMggC4TSikNk4ttPzUR/1nnzkR34WbhARpBLbRBRsAyAEmMsSwCCQQAILRGKZsSS2CAI3mKnSu2CbgWQqhVWMvNZbvgqPetmXoDmRoCU4BBadxYqRSaBW2LvrEk8bRv5S5/j1ukebHWPsd+jWJvpk1taUMAYgMQJAEhgSQEISAmyDAAQIicskiABIQNgmQiSmlgIpjLATIToFAM5ACtKNiMBpRGAXJoK+2+AnfvTneKPXf11e/uUfTWYSCmwDxgarIc1oEq/4Kq/EH/7Z40nAEaz2jliuRmbbC1omEmCDgjR0Khzur1hdOiRsJgeEKZGQImWQEAKDDSAgUTFTC0yl6yaaO574lNsZVwN9XyE6EpCFc8ISAFub28z6OQeHAwpx7sIed5+9xDXXn4KxAQkhUMGeiBSpxiMe9SBuvula7r7nIlF7Mhuh4PkTALZBiW3sxJ7wBFsnd7jummuIFA1IQcgUm8k9EaJ54K5zF9g9PGRyYoQQ6SQiSPMfLAAD5ooADBgQ/5tYIPP8EPwLbHPV8ycJxBUWAJJIJwlEBHZDNk6jaNx95zm+6su+ncf9wzOQeiI6msEWadF1lV/7td/j13/tjxnHRNFoOWFDFGM3qgrhghvMZoWP+ej35hGPuIU2QIlACiAAYZvMBBIBIQEg8yIRV0iiRBAKkHggAeIKCSJEhJDE/cQLJwkAKej7OX3fI4RtJJCEIsCAQRJgAIzB4DQy7F7c5e/+9ok84fFP40lPuo0nPekZPOlJt/HEJ93B4x5/K49/4q387M/9Ot/3PT+NXQlMuFJKxTYgkDFrHvNiD+KjPvo9OH2mJ2SKOmrpSRtkHkgSkpAEgNM4jRQAPOEJT+IpT76VCEhPhERBiCAkYEQy02Re/w1eldd/g1dmGgc8gUIkiWlA41ksLpOxeL6EgEASEhTErBX6ycy8phdkBidvuY4P+ZgPouuFsqGAsZoxjDH9aGoGgxrTYP7q72/l187fxS8u97ltc86ljcoQAwslm5OZUZArcgEEgCTuJwlJ3E8SAFICjQeywSRdV5CM05ToyCZMACAJSdgmM7lMDTORrGle0XLN5JHMRlHHfffs8fM/+2v0RYQTYRQm00hBqOBmeomHPvhmZl1PtqTrKnv7e+zt7YOMELYxIEzITNMEAgMoSBupYMDiBTBgnAaME+wAVS7tHTC2hoGIQBLGIAGAk66rlFIAkMTu7i5PfMKTqSrYCRgpSBsDFkwtOXV6m1d79ZdjGNaEREhIQhLYAEjCNsiAAZCEJAAUhWyF664/zQ03nqEZLBMhAAwoGzUEhnvuupvDw0PkJBQACJAENv/xDAAIEFeI/21kXhCCq/5FtnkeMmBAPJAxUuAUtpAEQN915FT4ws//Ov74jx8HMWfKRksBgRWMDRpwdAg/+AO/yF33nmcYlnRdhyRymohiJOEGXXTUYm66+TQf8AHvymIRZBOZDduAkEREIAljAMRzsnjhzGVSgAAbDJJ4bsEzBUjiWcSLpLWkTY2uzlgsNiilYpvMxmUCBIgrbDKTWgrOJNOUUigxp3Yb1G5BiTm1bFLqDtHtUPttSrfDt37bD/G4f3gKQUIz2Ro1CjlNYJASlcarv9ZL897v81a4HbGx2GC1WlNLwTybJAAkIYmIAMCIUgILLu7u8+u/8QcohJS0NmKbbI3WGsIIcCZ44oM+6N259tod+tJhB13tMQYgswEQUTBgzPNjGxAgAOxGqjGWNUM5ImMN7ZCZjvjg93krHvuYBzONK3oMbmSYMUASbo3IAAr33nuJn/29P+MvpjXj/CQb7CAbYkCxwjHQigkqoUpRJaIgCUlEBBGBJCQhCYCIQCqU0mEbSZRS6bqeWbfBpYt7rJZLIoQEqkky8twkAdA8kR5J1iRrzIBpWI0kqd0Gf/s3j2c9GJUg02Q2IowtnEEosMzxnS1mfQ9pai3sXdrn3vvOAQ1JiAIAhoJAyeb2gs2dLVprdNGRLQEw4gURQgpKqTSMLaZm+n5GRABgm+CZBClwEVMbsQ1AlMowjPz1X/0DIQMQEdhGDkQiQKqEzBu8wasz6wvZjABnkpnczzaSMIYQAG0yNkQEEiwP17z4iz2cYyc2mDCO5DJD2iiS9MSYwa233s3YJsDIBiAlbGOb/1jJs5n/owheAHPVCyODbHACCYAsni3INAARwcWLu3zmZ34dv/W7f0W/2MZqmJFahCScEKoYiNLzxCfexnd+5w/Tz7cYp8Q2UQpO0VojQqBGWITFa73Gy/CGb/jy4IkIIwEkdmIMSpAxYP41BBIACIQwgCDFMwkhbC4LCQCLy2xeZKUUIiq2kArz+YJaO0TgNOIK29igCKQgM5GCUioAkkAiERjkAISiMKYhCqt18o3f9J3s7i3puopI7IlaCyKQK9OQzGaVd3mXt+AN3/g1uLR7D7O+gMQDGZDEA0lc1kiMiej51V/9Pe655yKmEBEgIQWzWU8CCiglCYlHP/phfPiHvyd9N6EUOUK4AKLWDgNjG7lCvGACC9sAoEYrI1OfTH2Po/FWb/bKvMtbvCbZ1nSADGQiN2iJIhjD2GZTc37yZ36dP3n6nRxubDNvcxZL6ARRk6kMuDQcRhRAAIC5n20ykzTYAkQgSCBFOKgK5CTbmmk8oqsDb/WWr8sHf+C7s7U5wzZtSiICANsASKAwptGy0dywEwQqIgoQJmOkeSBtJidTmlTBBhBgACJEayOzecdiPkcR2MlyOfC0p93O1CayNWxDCAEyl23vbPOQh9xIRKPIFCAsQIB4foxwiswkIpic4OS6a09RuookMifsBiQpsADM0dGK9XpNqEKDeTfjT/74L7i0NyKJ1hISIJHAGGxajrzYYx7Kiz3mIRSPRIDdAIgIAGwDAIEtICilIInWGqFAWvMar/7yCFNKwTY2GEEpyEkbJ85fOOCv//aJRFQiKkojgyQgkMQLpAQlKEEJSlCCEpSgBCUoQQlKUIISlDyQJP6nMWDA/KsRiUlMYhKTmMQYY5urrrCNbe4nEtwQBiCUSEY2diMUYGgtUYg77ryXH/rRXyD6DUYniYkIxvWAMpFNIKRgyglqx4/+2C/x67/+h0QpNJvMgugRQDTSDSjkBDvbG7zPe78Dj3j4aciJYAKSdJJuNCdNJgMsnoPMC2djm/vZ5rnJIBsAY4yBxPzr2BBRAGgtkUTfLej7BU6RBgE2SGCb+0kiJPpaEQKZCKgl6AKKhN3ABkPtZ/zO7/wZP/1Tv8owjSghSHIcUBoy2FhskZPZ2pjxsR/7frzESz+YYTzCabAwARJgwNzP5jIBtolSiDrj7rsv8O3f/kNE9LRMnImBYZyICNKQGAi6Wnibt3kTPvTD341515AHyMQphnFCIUoNQEiBFEgFqQDiCmGLZ0vkpCQEPft7h7zWa78KH/oRH8DOyeP0pSMNGYWIQsmkDzG1iVahRPDUJ97B9//Iz7EsHamOZWlMkYyCTGNEMWhqNBIwVvL82KAISu2ICGoJIkfacMCiTx588wne8PVekY//uPflu77zy/iSL/kE3vmd34CHPOh6wqJoBq4gQMZKTJJO0klm0hpkFpyBU9hGghKA1mwdm9H3hZyMMFIAAkAykCARISQTEVgiCZ78lNsYJwMGJTYIIA0pZhtzXv4VX5xZD0WNQIDAQgqkghREFCIKEUFEIIFJTAM3FovKi7/4w6m1EBHgBDckYyAFaXHvffexWg5EVCDoujm33X4vf/pnf0GtFTsJCaVRNsJJDdGGxolj27zFm70us2pwI2oQBVQEEahUiAIEUpBAJkhQa+Hw8IiXfdmH8TIv/WiMaNmICCIBTEtjTOk6brvrLE95+j2YCk0oA1KkIZ38ywwYMGDAgAEDBgwYMGDAgAEDid24nyT+pzJgXmSEBRZYYIEFFle9ALaxDRjZ4ESYQMgGGwmwyQQhbLNej7gWXKApMQVnoQgKJjB24oRUI6pQbPClX/r1PPkpT8MytshWKKXQPEIEIogwbsnDH/4QPuCD3pbMASmJgAiQBAFIWMLi30QSCMTzMsYGDBjs5DLxr5ZpIIgoZAIEXTdDKthGCsBcZiNAErbJlqSNDUYgEQZlIptQUAgyk3SjtY4f/MGf4x8e9yRqKWRrlAKiEYJsE0WFbOamm07y+V/wSZy55jjjMIECCywus3gWIS6TiAjSBoJaF/zoj/48f/VXjyeigJIIAUAIEKEOKXE2+lnl3d7zzfmCz/8UbrzxBONwiDBd1zNNDSOkQBJSIAlJSIEkpOAKIYmIQJG0NsCUvPPbvTGf9WkfwUMf/CBcOjSZqDNaVFIggzIRUCJYHh3yBV/6Ndxzfo/oOtLBSIMiwkHXKrhjtEACGcuAAXM/SUgCBATiiiK4+abTvNmbvjaf9ikfwVd/5afzOZ/70bzne74ZL/HiD6OrjeuvPc3rvfarQI6IRuaISYzJTKYcGaeBqY1kCltkFjILmaJlki3xBEXJ67/ua1AlaoA8YgspAGM3UJJO9g8OWK1WGCEF6eAJT3gKFy9eokYgCWNAYFGiECFe+7VemUc98sFkGwmZQIQKQgBIAQgQEICxhGVqFUXmlptu4GVe4jGYRALJgAGTbgDY4ulPfwbD2LCFVJEKRM9P/czPM06NEh1OUyMIIARyo48ZReJ1X/dVeLHHPoKpjUCCTGsNJFBgCytwCicgAWaaRmazGR/24e/J9tYCZyCBETZXSCgg0/zDE5/OuYuH2EEmhApYYIOMeGEMGDBgwIABAwYMGDBgwEACCZgHksT/BgYMWLwwhAwyyCCDDDLPZK56bgYgbExgEiysxIBkhEhAITKhM6wmyKlRqEQKkUCSgBWAkMAySGQmpQZ33H6Rb/62H+Jw1cgw6QEbpIJSZCaiIAKcvMkbvR7v/h5vxvJwl740yIZcKBJhEylkno8EGWwgEQ8gIYlaCpIwV5igZCJAGCkwSRiwQAFpEM/m4EVhGxtEMNmkQYgEMrjMNk0BTuxAJJJwmqkNDG1gahOZDQuE6QwSiIDJ2MnTbr2db/zmH2WQSM1oGeCKbRTGBKFAiMc88mF83Ee/P4t5gkWxCCBKkGlMoBBWIkNIlCyUBDxSZpX9Q/iGb/xOdveXNAeZBoxsjDHGIYhAMhuzGW/9Nq/Ct3/bl/Lmb/a60EbWy4GgMusWBBVSRGuoNYpNGDInQg0pATPrKvbA+miPa05u8cmf9P584Rd+LDfcchzVhqcGKkAjc01gZMgGIehkfuLHf53f+NU/Yj6fMZWJUgIR4AIKHKYABQECEgmkQAokEREUBXZSi8ET2SZqiAc/+Dq+6Es+kS/6wo/knd/5DXnYo29ha6en5AxlQRRKgbd86zfgxV/yQeztnsMNpnFkGpJpBKaCW0I2AFoaRYCFXKgUigrr1cjDHnYzb/U2r8cwrik1UAShIHMkBOEOaJTouOfu8wzrRiAyoes7nvL0O3n67fcxhhgTggCBoyJVqiZuvOE07/++74jaikJSi0mNOIAQzRNJw0qSxmRjJ4pGUTKs17zd274hD33oNRQFEUCASpApSulJwXIcefwTbyObqFGZpglbbM6O8Yd/9Hf8w1OeAUXIE+kVCRgwMHkE4Kbrr+H93vet2d6oVArKjogARgJQFiIrFkQNhAiCYbnH27/1q/Dar/EqpAdKNIKK01BNIiIhUyzH5E/+6O8Zh4bT2CbdAAMBDswLIyD41xEg7icJANvYDUggAQABwfMS/8MRXPVv0hAgbAGBMXYAAsBASBCAoDkRQgJLWOIyAwbb2AbAhhQ0zGy+yW/8+h/zq7/6e9hBLZVxaoC4nxSAcCahwid+0ofyKq/6MiyXa2ZdocSEG+DgXyQuM88kA4ltQAiQhBAosYwFBgwYgOC52WCbfxWDDZKRDRib5xACASCuCCCIlrRpYhoGxnFkmAaaR6YcEQ3cyDSEKH3PL//qb/M93/lzqCSJKaUQYXISpjFlwwgFvMmbvjZv+3ZvRq0jRYlaklOjK5UApiFRChHYJm2kwIZxMvPFjN/+3T/h53/u1wGBklIqzkItFTBKKLUggRTQCg9/+C18zdd8Bt/wzZ/DK77iw4kY2N/bZcg1pYMyr9Q+iE6UDjZnc2hJDeGcuHRplxM727z7u70DP/AD38T7vs87sVhs0GmOJ9N3FRVo2YhSGSeoZUYUsJI//6sn8K3f/v30sw3AhEHNgACBwFwh/iWBFEggNUox9sByfUC/6Jkv5gDMZxtAQCRTG6il0PcdN95wmi/5os/iZV/2UQzrXURSoiGvmdpAiQXyMXBPXxfk0BBGaozjChi47todPu0zPokzp04gBQZsM9lE7ckUzWZqDRL+5E/+mqklUlCjozVz7uwlfu/3/5o2GZNYydQaFkzTmhIFFLzhG706n/8Fn0jRkmk8oIZwMzaU6LCDdKDokIJSOmgdhwd7fNAHvx3v8I5vSO0X1NKzXI9IHdMERYU2NUi46857+au//Fu6rmeaJkoUhnHEMnv7S37xl36D9ZAY4SxEzMABiFICKai18oZv+Fp8/hd8EqvlBSKSokqhA5taRTBSAgLoak8b1rzB67wGH/fRH0pOSTZIJwZsYxuTtDZh4OlPv4c//ZO/RBKhAMAYxH+zAAAMJM/L/A9HOXbNYz5bEpKQxPMSIP5NZP59gv+ZBE5kceLEJm/2pq/O1s4WgUAgGxNICQS1wJNvv4ef+alfZbZYkBYCxBVCgHgWcZkknIXWxH1n7+PlX/bFOXF8h1KEEMggI4EEJpG47NprTvPnf/K37B8ckoyIGaEKNsI8XzLIXBEIIQSYnNZcf9MNvM1bvTZ9AA4cAAkIETiBgD/503/gr//q8SgqWBhjJZKRCy+MeCABAiUh2D62wZu80aty8uQ2ciBAgJxAgCCi8JQn38ZP/8yvUWZz0kaZJElzw23COVIEVmIJK7CCv/iTv+bVX/3luPGGMzjBmSigqEcKELQ20fczHvSQm/nrv/s77r37XqRALsiBEAHUUrmfJCxoQMPghui54477eOxjH8F11x9HgCxaa5QoGCOEFAAIgAYx8YhHPIg3epPX42Vf5sW54frr2ZwvKCRVppMowLwW5rVy+tQJHvzg63mFV3wx3v3d3oKP+dj35W3f7g255vQO2ZIuCm7QlY7MieaJUjumZooK4zARRdxx91m+4iu/g79/3NNQdKQTI4KeVKJI7MQGSQDYIPF8GbATCSQRAtE4Wh1w88038DIv+VhySqAQpaAwISGZNo1IwckTW7zO67wme5fOcdcdZ1keHQFQImjTSJFAA86RWiHbCDnRd4VHP/rhfMqnfDCv89qvSLYJSThBISThFChASSnBM27f49u+9Yc5PBogCpbAgR3sXbrEa77WK3Ds2AbQCFVMUjrhFCFwNh77Yg/jkY96GLfd9gx2L1xkaGvSI84kJJwT07gET4TgwTef4eM/9n153/d5W/pqWgNsSlTSonaVcZzAYInf+I0/4Nd+7Q+BGVMzEkQNQqbZ7O3t8Yqv8NKcPLlN7XrcAAGIEoFbkmmm1njYI2/mpV/2JXnGrc/g0qVdxmGF20S2CXvCOZFt5NhW5c3f7DX4uI97L667/gzjNFBKIAnbdHVGZoIhgCgdX/8NP8if/vk/0M/mpI0ASbzIZADA/HtJAgSIF424Qvx3kIx4gahc9W9kkAFjEikJBdjcLwzmCjuxjQ3YgHkONkgYkACEgeZCqfD3f/cUfuiHf4FP+9QPhBwomgHGNveLCAAyJ172ZV+Mt3/HN+I7vv0naCmmnGhNKMQLYp6LwDYCJCEFSNgGQAYQAsKQABYyCPGfQTyThGxAmCsMGLCNZZBBQgLJkAlpLBhzIiVAEEGUjoP9fb7qy7+HL/vyT+K6a49ji9ZMOlEYWXQRRMBDH3QDH/ZB78bHfuwXsV4B6sg0CqOAJAEhCQuMQEKG5kpXKk95yu184zd+N5//+R/HDTecpGWjRkdrSZSCnYgropjWTNCRDbY3Z7ze670Cr/Par8D+7gHn7zvLpd1LLA+XTNNEjUL0PcdPHOPk6VNsHdtkY3NOFNOmRkuhgEYDNZobBNQIpikpCpxrahXjuvAt3/iD/PZv/RnQkYAFKJic4MQ2AJKQBIDECyQBCAAsWhNdzGjjwG/82h/xxq/z6tx4w3HCQU4CicSIIFShJQ5z4/U7fNqnfziv/Tp/ya/+yu/xV3/9BO668z5I09pIc6OUQIITx+fcdNMNvMHrvxZv8AavxSMedgOhRigAoIjmpJDgCiRWo8ScH/mhH+DWW+9gsXUMuwCARCmVJz/lTn78x3+Rj//492W9HkGm1CDdkCoFmDzRppHXee1X5iEPuYXf+90/5g/++O+47ba7uXB+j9aM1LG9c4wbbriWV3qll+R1XusVeMyjHkShMqUoAaZhAie4GQVAcOHCJX7ll3+H5dEA6pEC07BhArp+i2c84z5+9ud/nQ/54HdmliN9nWFAgG0UgI0kxjbxmq/xMjzsobfwR3/0F/zVX/89d915H3t7SyIq28c2efBDbuSVXvGleIWXfQwnTyxobWTW92Q2ACTTWkMEdqOUyp/8yd/yMz/7m/SzDTIbApD472Kb/0OoXPVvZCDAAAKEZNJCEkrAPIudYCEL2QgBRhL3k0Q6EQLABhRkjpQy50d//Jd4qZd5OG/75q9PGwGBJJ6HTe3EO7zjG/M3f/UEfvf3/pqolSg9Ni+QAHOFAAwCJAgFpQRGJFfIgQQYDGCeTQDiP4oBSSCBAjuAwDKWwIANJAYEmAQCAKWRRAgS0zJRrYxTIwyhQr+Y8+d//g/8xE/8Ju//gW9BCagxI3MkLKRCaw1no4R47dd4JT7og96bL/z8r+L48esZ3JjaSN9X2pTIRgIwWEhCEYTnjOMKCX7vD/6cz/28r+LLvvQzOLa9QU6mlELaGCEZgGwCV4QICQAMCnPsxCY7xzZRgiQA7ASvQYAqSSCLcQURPWDQxNTWlBCoAKJNE7XMGMeRUgrDMPG5n/s1/PhP/Bpd3WBsiTHNEEW0bBQMGABJSEIStnl+JGGbiAADGZTSEQJReNzfPpVf/40/4X3e9y1p40BoBg5KFWQSKoCZphEhdrZ63uRNXoNXf/WX4867zvG0p9zOk5/4DM7de4lhWrK5teCWB9/AYx77cG66+RquveYkeKQWU6KQk1EJ7MQGO3EmUUQpHX//90/lB3/oJ1kstpACCDInTBAq1G6D7/+Bn+ZVXuXleZVXeQncEtvIQoaWSUQBCWxuvvEU7/LOb8pbvPnrcfHSHnt7R4zDhAKOHdvh+LEttrc3qAVqiNVyRT+bk9lwgJ2goGWjtYnNxQa/+qu/y1/8xeOAnlIK42qidIHUyASlcBZ+9hd+g1d9jZfnNV7xxZlyJKIHm2maKKVQSiEzqVHJNnHtmQ3e8i1fkzd+o1djuRoYVgNWYTbv6GbBse0tprFhF7oiQEQE47QmStDckAoqld1LS77ma76L1TqhiBIFG8D8zyTAPJv4H47KfzsB4n8dVwTYARaRAargBBlJyIGAMGBRXJCFDAjAAFiAQYAM2IgAoJsVVkfQ1cqUE1/8pd/GS7/4S/Ogm08zZRIRPLdaK7Y5deo4H/lR78sf/NGHYSqFZEqhAPOcBBiQhQTmAQwgQCgCZOyCZawAQRhaAIIU2EYYGxD/JpIAkYK0aAgDCYTACBDIIOEEY0KmZlItRgCLRECSzVim1MrQGl1XyTRtPVJLsGoTP/qjP8trvOZL8phHPZwmEdGwC1NOlNIhknQDwYd80DvxD3/3N/z8z/4OW9snqaUwTokQEqBEQMgkAos2DZQaOAs1Nvi5n/sdRMfnf/4ncc3JLYZxIgVdFOwkFJhKKWAa6QkQZGAMkShEqUHLxE6iiK5t0Zwg4ZwYhzV932MnTtNa0pVKtkRVZELQkWGohdVKfNZnfRXf8wM/zfFTZzhYrokoZCZ11jO1CUUBm/vZRhK2sQGEJJ6TMCYU2IlCKAAMmGEy3/DNP8irv+6r8OiHX8+wGigSRYUxJyIKtVakigVdFMYx2VwseMyjH8RLvthDCBXCIEECCUzZWK1W4GTWzZmy0caJvuuZpolSAqkgClmCqU2MK/jWb/tRlkvoF5U2JREFBJIZx4GI4OCw8aVf9s184zd+AddfuwMT2CLUqLWnOTGQbpToadPExmLBiePHKSWQINO0sYHMlAN2wRT6uZAaSiGJcTKlC9yS+XzBbXft8W3f/kO0SUQpjOuBEpWiYGoDULATKbjrrgt89dd8Ny/3PV/Bos6Z2kA4mM/mtCnJKUGBW1KKKFFpafqNGbOup56qiIYN0zTShoG+9igrzpE0pJNaC4RJg21amh/9sV/gr/7mGcwXm6zHJW2EiADxn04StnlutpHEcwqeTTwPB/9DETwXSfzXESD+9zEiMIEIQKDAFjbgQOayQFiiIsKFcAAgnklG5jLbPJCA9eqQGjOQwOLeuw/5uq/9Tvb2D0gnICB4DjYg2gSPffGH8Bmf+bGMwwQ2YJ5NAICRhMyzSCIkxBVpowisIAksSAmLy1LgMAkYI8A2z2LAYBvb2MY2trGNbWzzvAwGBNhgY4MQCJAAkEASAkKG1ohmikUoIAJUoBSiFKbWqKXgTISpXdAScOHW257BN3/TD7K7d4C1BILEKIRCtJZEBEpTy5oP/9D35sVf/GE4RzKhiw4RKIQUSEEoCISAWhORiELL4Nixa/j5n/9dPvGTvoi/fdyTSQm7MUxrBDgb9prMkTYl4YIIpKTI1BZUB4ymNOgUMCVTDqRHkhEp6Wolp0TZEI1Z7RCVUEeORjaTYb0eeOrTbucTPvkL+MEf/hWOn7ye9TgRXYEQKkGbJgIRmUhGEpKQxP0kiBARIqIQUYgoRAS1dIhCRCFCtDYy5hpHEl1w/tIhH/Uxn8k/PPEZWEGLkeX6EEgyR4ZxTctGZjK5EXUkisnJrFcDw3rJanXI0fKI5eqI9bCktTV9JxazQnpCEdTak2kiRNq0bIw2U06sW+Nnfv7X+e3f/zPmW8dJgyTSSbphN6IIFTGbbfG3f/cUvuHrvo2L53eZpoYMimDKpOWEIsGQaUqZ0XU9LRvDODIMI9M0AQCilgWl9IxujCSjk6bGOJhaO1prtExuv/McH/1Rn8Q991yk9DMMlFKopdDaSIQoRTgnigrz2Q5/+qd/z2d95ldxcXefaZowYhgn7CSiEApKKeAAV4p6aKKrFdqExqBkx7xuMosZag17hQQgau2YpolpGpimgWEY+L3f/yN+4Id+glI2GNsIglIqiP8BEjBXBC+Ug//BCJ6Lbf5rBCBwgAMc4AAHOMDB/1yGCLAxV6RWpCYiQAhrwgGEaIguKjgRRgCYyywAJAEgCSwADBT1OFaMOVLKgs2NbX7jN/+QX/yl3yUtRMUpcCERpmAnJIREa423euvX553f9U2YxkOCEcmkDQpQgEzaWFwmQOYKQxCMmL4LIhK7UZgITZQUJaEyEUwUxKwWkMhMVAIMAgSg5EVlEpNEQiKKIQRmpLQROYlMgkQ5USwqZtEVWoGCiQQjbAgEEgYiAtKEIQxKA4ERoQ1+/Td/j5/92V+idj1Ta6RNCOSGwoAopTCuBx758Jt4//d7R47tzKgKsg0oJoywO3APrsgQbsiJnIRACjLFYmOH3/mdv+TTP+Nr+c3f/COiVGpfmNwwIAkbCGHA2QgnZGKChkkZJEiBCigIFTAEJmhUNUImFGRCpjGQGIcx8Id/+Fd85md+Jb/8a7/LxrEtpjYRBCKQREQQEUhCEhC8IHZiGxBYYIEDHAAIYSeQSAW7YILFbMaTnnAHX/yF38Ktt94DLpRuzmRjCTAhAUADZUdYFEyRgMBRcREqAQAWEEwpUAUMJNhAISkkYsqJySN/9meP57u+62fI1jEOS5xACNMQgQkQgEkn836TX/mFP+C7vu3HWB4eoQItjTFGtAmkiiTMSGrESqQEjGQcxmokI2ZEMkJIBQgiCmaiFLjnrvN8+Zd8I3/7109kY7FBaw0pAMickMCAs4HE0BIobG+e4Cd+6lf46q/7fvYurbDM6AYhjJETbABssEBh5EYQKMBKso04E1tkFJLEYdImEJqglo5/eMJT+YZv/EHuPntAKxNTG5GCtAHxX8E2z48kIADxbAIHOMABDnCAg//hKMeuefRn80IJEP8mMi+YuEL8b2QFduPkyW3e+E1fnWPHF4gAAwLLgEibCLjjrrP81E/+Kv18RsMAIAPi+ZHEFQaBENlMSGQbufvuu3nFV3gZjh3bRmGQkQA12tRQBAZQgpJHP+rhPOWpT+HOu+7BFCIqdgJJKABABowEEIDAIqKwHpc88uEP5s3f7DUpNsVGFkFQEKQxEFH4q798An/2Z38HBFEqtiESYSAA8YJI4oFsYxpRg5PHt3mTN3pVTp7YocuOKEIWVSISlEGU4K67zvPDP/4L1G6BFSQgG5OEeIHSHWjEZWCckr/928fxyq/8stxw47XYiUIgQADGAFFRDW55yC1c3L/EH//Zn7PY2mFqBgK7IDoQRBhJAEQEUmAbMJJA4t6z5/jTP/5z7rzrHm550E2cPnUSEqZMHMICBRABCKlgGgYIEQJjbJM2lkGGgMQkYIRbQWFgpLlR+hn33nOeb/22H+Xrv/67eNJT78TqMAIlCKRAEpKQhCQkERFIQhLPjyREcD9J2CCBADASSAIgIpBEKLj37nt5xq3P4MUe+xhOnTlJJhQVisQ0jShMSNgBCiQhCQwCDEQUQEhCCu4nQAgnhAotTQKlFP7iL5/KF37hN3HbM86BKuM0EsXY4lnEMxlFIhKnedw/PJFLu/u87Mu/LLNFZZpGSlQyjQQoQSO4EBEYYYAIJAEiMUgQomWChG3W0yH9bMaTnnQHX/5l38If/uFfkw6QMAEUIEAABgEWtRZsA8ZAXzue9KSnsHfpkBd7iUcw35gjC2kkAqxGYlBiwAgIkLCS5oQCKsICBCJJEsu0NlG7Gb/7u3/FF3zB1/OUp9xNiQ1K6UCQ2QiJfxMZADD/8QQIEP8TSUa8QJRj1zz6s3mhBIh/E5kXTFwh/jeyBqQ1x09s8CZv+ppsbS2Qe7CwhUrQEuwCRdx253387M/8BqXvSENmgowInh9JANimlMA2okBCLeL8hYvUruNVX/mlaBjR4VbILPQCmggKkYI0mxtzbrr5On7/D/+E/f2RGj2oEUVkExIgA0YCCEDYJjUwToc86hEP4c3e5DWgmeLAamQmBoxBQRL85V//A3/x549DKiQCjGWQwQGIF0YSALYBiBJkJiePb/Emb/Sq7GwtUDMtBxwFZ0OIBFqYu8/v8pM//RtMDawgSUKJbQKBeL4yCyoTqFGi42h/4ClPeRKv+7qvzXw2AwschComaM1UVdq4puvhJV78sTzucY/jSU94KovZJpkB7jAFZBAoEiEAJAFGEpJwCFQYhhV/97eP5zd+7Q9xFh7y4Fs4dnyLVGNqIwqwAydIAWoQoDB2YkAlqAESl6UDUUEddgE1UhOz2YyjVeNnfuq3+YzP+Gp+5Vd/lzErqMcUoojWJkIBBkk8N0ncTxLPTRIiuJ8kQEggCZwASEISAK2ZjY1N1kPj9mfczu/+3h/xsIc+mIc+5GaQyTbQdz3TaErpcAFhTGI3BAhjFSIK6eQKkWkiCkoghSOY2kTUgIBf+uU/4GM/9ovYvTCSGBsigigi00gCQIBC2EmJgjG2cXb89d88nj/7iz/nwQ99EDffcgOoMbY1RBAKACARxkos09ywkyQptdBao7WR2lWmaaLrKvP5gt/4zT/mMz/jS3jcPzwDu6PWGZkJFKQAAmwQIIgoTNOISSICJ7Rm0vB3f/sP/M3fPJWXepkX49prjhPqcI5IPSJoThRJFKPSMI0gUAmMydYwJp2UEiQQVNbr5Nu+40f4gi/6ei6cX1HqnMxgmhoAJQoKgfnXkwEA8x9PgADxP5FkxAtEOXbNoz+bF0qA+DeRecHEFeJ/IwFB48TxLV7z1V+e2ayQmTCOeBjJYY2HCcaBNhxx9q6z/OTP/xYlKuYKhbCFJJ6bJAAigmwmogAQAWmTCc94xtN5+GMeyokTOwzDyHpc0YYj2rBiGgemcWQcR8ZxoLWJ4ydPMts4zp/+6d8wToBMZqOUDmyQASMBBCBsUWvQhiNe7LGP5lVf5SVp08gwDeSYTEOjTRPT0JiGxrBa8YTHPY0/+dO/Jw219iRGSpDBAYgXRDx/mcmZ08d5tVd9abY2Z2SaqY20sTENE9M4MY4Dw3pgvWr89M//LodHaxwCjAqEBAASz49pIINFUaGWwh23305fg5d47MNp08S4XrNeLVmvVqyHgXG5IltjGCZC8Iov/0r88R/+OXuXDqEUoCAAJVJDNgC2AZCEJFxMc6ICJQqiZ39/4Ld+6/f5g9//Yw6PVizm22xtbNB3c7oq7KSUQBmkA6kgFbBIgycoqtSopCcMKKDlyDAM3HvPPj/1U7/NF33Bt/D9P/hT7O0v6WYzmhNbRBRsKAowzyIJAElI4l8iCRHcTxJEEOIyYSKEJGwjiQgxDBNtamSa+86e46d/+peYRvOgB93ExtaMzIm+XzCOE8lEKQVsUKGUHqmiEGmDRURBBNmMLUrtaF7TvMYyz7j1Xr7xG36Ar/jK70TeJAE0ESGgkM1EiIgAQBICBEwT1NqRJA3o+g3uuP0efud3/5ijgxXXXXsN2ztbRA1aSxQVomAABVKABQqiVGwhBVErNkxD4wlPeirf8A0/wpd+6Tdw8eKa2s1AgQlQBUASCMBcJnBCKcJOMEAQUZAKpet5+q3P4Od+9ldxdlx3/TXMZ3OsJJ1ECUShTcKtEPTYjZZgCnIgCpliTDMsR/7mb5/Kl37Zt/JjP/FLRGxgBCFsqLUiBQCZRuJfTwYAzH88AQLE/0SSES8QuvnF3to8gG2eU4CDfxMlYMA8r+AyB/8rqZDTmu2tBY945A3MuoJahySaAiIpITBQR/YOJ/7qL/6BWmaICpgook0JBJJ5IEnczzZSAImBEgVscho4eXqbG2+6FlsEwtloGgERqqRNYlRFXyvjeuLxj3s6omOaJiQhCRAogSRkcAUCHDgnWltxw3XX8bBHXMs0ggQmiRCYy9JJLcE9d5/j9tvOQvQMk1ERqQmpQRZw8IIIsI0k7udsRC3M+p5HP+pGlKaLDTLWGCOMELawBsah8IQn3Mbu/j5pY0YkIyAIxPNnkmZAIoASkG1kZ2uLBz/sQUjCaZBIjDGBqLVS+woym5vb3Pq0e7nttjupNcAVEiAJJSBSRmlCAiBlUiadAIQLspACYcbVmswV199wDS/xko/mZV72xXjEI27humtOcvLUcTY3NohZT5SCJCSDIAzTMDKNjeVyzYWL+9x593084xl38rd//Xj+5q8fxzNuuwvoqF2PEVGEBYlJQ1HgTADshiQAJPHC2EYSAFKAC/eThBUIIww0SgQAmYlt7IlpbLRMpjZSO/C6Qq547Is/mLd4i9fj1V715XnIQx/C9tYcmWeTwAaEBLZJgW1ARAkQZGvs7x3x9Nvu4fd+98/4pV/+bZ7+9DuJuiDTRAlwIlWmydRayGw8kEkwSIXMhDAIZIEh0iiTBz3kNK/9uq/Iy73ci/PQh9zMqdMnmW30FImwgSQtrMAS0zhyeLTkvnMXefrT7uQPf/8v+d3f+WPuvucCXbdBlApuAEQUsgmUAIABMMICmWcymRBRGKaBvi84TcTEsB5RE498xA285mu+PC//ii/JTTdex5lrTjFbdPRdpUTgZiKShhgbjOuJ1dGSe+87y5Oecju/9eu/y5//+d9z7uIR0c0ptaJMMg0SoiIFtkEGm381JQCQ/McLQGDxP5Eikc39bPMA6OYXe2vzALZ5TgEO/k2UgAHzvILLHPxv1AhCDWcjfYQzCc+QhV1RMTixG9YKlU2IQFRkYZsIkWmQEOaBJHE/qZDZiGIyEynACU5aQrqRnggAjLJCACRIZMCUI5IIB13twBVRAKMwOEAJJCGDKxCQAo8oGjZMPqJlT2JwEAE4CRVaTlSZEkGhJ+qM9ZiUrtAYkRpkAQcviHhekZASSdJ8gCdhKooGLkAjDbVW3FZ02kDqaDLrcc3UVtgTGPraQZrnp2GSRAoQkAlOAmhDIonMpJSCBRFBhAj1QAANFVOiggqSgUAGk2CAwAG0JCQMpBILjAAITDaDOkQhbIg1maZNjb7v2dxYcPL4Ntdcc4qTp46xeXyHja0N+r5SatAymdZrDi7tc7h/xO7uPufOXeLchUvs7R8yDgNSR42KESjITFqICGESBCEgGwDYvCgk8ZyEqNgGQBJWAIlspCQkbNNaI9tE5kBmIolGw57oNUMqjOuJrq/cfNNpXvKlHsnLvexjefTDH8aDHnwLx4/vULug9gVkCoVMcMA4NlarNRd3L3L77Xfx+H94On/zN0/mHx5/K/fdd4mhrSldYIsoE87AOQOENIHBBLaJCIyxG1ckomdKUBG4EQ7ChcDYE+mRY8c3ufHGUzzoQddxw4Nu5OTxYxxfbNCXSgKHw8Cl/UPuue8Cd955B7ffcRf33HuOw4OBUEdRIbNiV2ot2AMRwgkmAQMJgCWMAJDBNiBAUCYUiRJsAyYs2tgoEhs7C85cc5JbHnQjN910LadPHWdrY5NaC2SyHEf2Dpbcc9c57r3rXu66+17uvvc8q8MlXV9pUWhUbOgUYAFgQ0SQ2YAJECD+VZQAQPIfLwCBxf9EikQ297PNA6CbX+ytzQPYBkAII/51zHMy/zIB4vly8K9lgcxl4oUzYIHMv5oBAWAQgMECBATC2AkAaqDAGQDYCTIAEs9knk2AwAIABJjnlJgEhGSMEYDBDiwQgAAJ20ggm2cTABKAuEKAwOLZDDZIIIOFMSDEA9gYc5lBCgxIASTGiOBfS4ANCOyGJNJGAAjb2BARCGNDKEhEZjK1gWlakzlSIlAaCAxIwgIQUnI/AdhgkMAGbAwIMCAJFPSzHkm4NUIFAAMUnsUpXhDbABhQCAA7AQHiMicGJCGEbWyDTRoQGCMACduIxDahQBIGhDBXSAIHSIgCGBsUAAYZYWzz3CRxP9u8MJIIAjAGFIEUZDZkCMA02tRorWEnYO5nAAxpsJAKESJzouVALWJrY87J0yc4feYkx0+e4NixHTY3t5hvHAfEMI5cunSJe+6+h3vuvJuLu7us1hPOACpIAEiGMMjgABdAQHKFeCBjMM8UgAADIAlshJGEbSCxG+mJlklICCEACWMyDVGQDBhJSAUjggoEWCAAAyDAJC8aAYkxigQLABwAYIDEGGzsxDYYJIECY0DYEBIRBSQkgRMDIAwIAHGFkYRt/s2U/IeyeDbxP5mUCPNAtnkmdMuLv415ANsAyGCMeX6C58+A+dcRIJ4vB/9aFsgg/mUGLJD5DyRAQAJgG2TA4AokYEwiCQAwYJ4twALEv4qS52YeyAjzQJJ4TgEWIF4Q2zyQJABscz/bSOK5SeI/gm0eyDaSkERmgg0KIgqQjNOaYVjhNlEoSMIhbAOBBaHG/WQQ/7IpoesLEYEkQgUpyGwoAAf3M5BO/i1sI4nnJglJ2AZAEvezzfNjG9tcETyQJO4nARgA2zyQJO5nmxdEEpIIhG0AkDBG5jJno00jrTUAJPH8mYgCCNtIRmEk4dZobaS1xtgGxrEBMNs4hlQJBQpRFNTaUSOgFnCQaTIBkghAPJsFiBfGNs+PJO4nCdugJBSkk6IKEk4DBoQEtkkbZMDYxoZQAYLnz4D517CNZIwBEAUA2yiMJCQBIIRCCGEL29jGNs/NNlf955ASYR7INs9EDYRtnsW8CJL/OAbM8xf872TuJwlzvwQAgRCQ/NuJK8SzOABAA/cTVyRGAIgHso0k/iNIAsA2kvjPJAkA2wBI4n6SIAyA3QCopUe9aOOIWwLgBCQAZEA8i3jRFJkcJxxB1IKKAKEIMM/FSMI2AJJ4QWzzQJJ4fmxjm+dmmweyDYAkAKQADJhnMwAgJPFAknhBJPEvsc39BIREc8Otka2RmYAB8YLYJjORBIANbmAaGFQ6iipRZ2xsVOb9HKIHBSiwAUxmkjZuCQYpiBAQQIIBBJh/iW1eVLbBIiWkytQMmGczALaJKGCT2QAhBRBAAuY/giRscYVBXCYJLGxIgyQAlAaMba76byLAPIttHoBqG9tI4qr/COZ5GEBcYSAB8+9jnpd4QQLxgthGEv8Wknhukrifbe4nif9ItgGQhG0AbHM/ydjCNhFBV3uKCjk1WptwJrZBXCbzr1ZKITPJTHIytoliIgpC3C9tjFEEIfGCSMI2ALb5jxIRANhGEhBA8mwGhJ1IAAaC+0nigWxzP0m8UDYgJDDGNnaS00SbGhgQSOKFE5KQhG2uEFgAZDNSUKLQ1Y6IShJkGtO4QoBAIAoIpOB+NkAAAAKS/ygRgQ0gbJB4viRhJ2AkcYWxGxL/wcTzF1xhQADYPJN5braRxFX/ragAkrjqv5IA8+9jkAFwCgAQABLPQRL/0STxopDEv4dt7ieJB5KEbQAkYRsASdgCAjAAtgGICEoXRASaJsZxjW0UQoV/NdtIIjBpM00TkUmJRCqUUogIyCQBY4QAsM0DScI295PE/WzzQJJ4bra5nyRsc7/MRBIAtpGS52UkcYV4INv8W0kiFEDi1mhTIzOxjSSMsQ2AJF6YzEQSAJIAkILMJKJQSqGrPYqgtYSSABgjxAPZBsBuSCAJSdi8yCRhG0m8MLa5QjybeSDbSAJA4r+EJK4wDySZ+0kGwDY2SDyLJGwTEdjmqv9k5jLbPB9UrvpvIsD82wksbPNs5vmxzf0k8e8lif8OtpHEA0lCEraRxP0iCrZ5FhskpEA2tVYkAck0jdgJiH8t29xPNgI8TTQ1IgpkQN+BAgw4MMnzYxtJPD+SsA2AJB7INgC2sQ2AbUopANgmIgCQBIBtHsgGEJL4jyQJGWzjNjFNE601ACQBIAkA27wwEYFtbFNKQRKtNaapUUtH3y2otZKCtIkaNCe2AIHEA0lCEvezTWYSEfxrSOJFZ8BIwuYySdhGEgCSyEwk8UCSsM1/JMnY5rllJvezeQ42z2IbANtI4qr/XMZg8wJQueq/mADz7ydASDxTcj+FAMD8h5OEbf47SOL5sc1zs4WdSCIiwMaAuZ+ptVJK0FplHEfSIwC2AZDEv5YkLjNkNjITA4oCChRGErZ5bpJ4IEnY5n6SeH4kASAJSQDYBsA2krifbZ4fSQBIwjYvCkn8S5xJ2rglbRpwGkkohG0yE0lIAsACmecrM5GEJDIT20ii7+b0/YJSCpJwGpNMzUiBxAMIEABgbPNAEcF/BkncLzN5YWwjCRAgwNjGTiTxH8k2z48kXhSSALDNVf/tqDwXSdjGABLYvGDi2cz/BDKIF40AzH8DAeYKAwLEcxBgXggDBkASIO4XCmyDeBbbvGgMEphnEmDuZ/NMBgSYZxMAIMD8R5CEbf71kojgWSSwAeMAG7CRglpmhDrGdkSbJtImFEhgGwNCgHnBBBjbAChAgrSZphFrIqJQakeJigBj7ieJB4oIACRxP9vczzYPJIkHksQLExG8IJL417LN/SQBkNlo00hrDaWRRIkAm7QBkASAbQBknkUStgEwgEASNmATqtRaqbVHCmyTNgiEEGCemwHzX80295PEA9nm+TNgACQA8T+Nba76H4NqzP3M/YwBzAtgQFwh/qcxz0k8m/mvJ4nnoQAMABYAiOdi/kUSYB4oE0BcYa4Q/zIBAotnM8/JIAMJBGDAgHgW8x9KEv8WtpEEgG0AzDNJGDBGAofo6wZjGWGcaK3h1jBGEpIIAMwLIokHskGABInJbHg06kyJQomCbWxjAAQYSUgCwDaSyEweSBIPJInnRxK2AbANgCRs80CSeGGEeF5GiMRI4jKD02RrtDbhnBBCErZJQOJFYhuABAyIoCVIQe0qpVZCgRGIy8wV5qqr/i8SEpfZ5rlQzXOyzb/MgLjMAsT/ZOZ/GoHF8zBXKAGDzL+JK/9xxBXmMiWQgAHzbOaKAAEW/xPY5vmRhG0ADCCYEkqdUWrPelgzrFcYUyQAIJAS27yobBMRFETauE00m5QotVK7nlIqmZDZQCIUCLCNEE7zQJL4t5DE8yOJ+0nCNg8kCQCZ5yAFksg2ohACpmliGkZaNgRIIkI8BwlsXhhJADRMGtImFEQp1NoRUVEE5jmZq676v0sCzGWSALDNM1H5NxMgQEAAAAbMVf8aARgwzyuB4L9GAAbM8xJgrjBgwICA5AoB4n8DC7B5XkEmgOjqjIhgHAeyNWxjmYL514gIADITbIoCY1prZCYk1K7DADZS4EzMFZKQhPi3k8SLyjb/Etvczza1FFo2xmGkTROZSUFIwgLbPJBtXhiZy4wxgEREpUZHLZWIQBK2AZCEueqq//eoPBdJ2OaFCwCwAABz1b9V8mwBGCyQ+a+VPH8GzLMJEABgQFwhQABg/keTwTaSeG52AhAR1NIhQWuNNjVwwwkK8y8TEmQmkpCEAQsiAinITKY2km6UqEQpRAQArTUAJAEgiQeyzb+GJF4Q27wwthEAAkASkgDITMZxYhpHsjUkUUrBNjaX2QZAEi+SELaxjVQoUYnSUUsFwDYAkrjqqquehcrzIYn72eZfZv6nEGBedALMfxUBAOYFE88m/svIXGYA8YIJCCB5TgIEFiD+JxMgCfOcFIksrjAAJSqlFFpptGmEaSKd3E8S97MBjCTA2DwHSxhBmvvZJjOxR+RG2NRaiQhs84JI4oFs88LY5gWRxPMjCds8i3kW27TWmKaJbCPY3M82tkECQBKSsI1thEC8QJkJgBTUWonSE1FAAkAStrGNJK666v8N8xxs8wBU/j1ksPifxPzrmP9K5vkTICABQOa/nMXzJ0BAcoUBAwYEACQgQKAC5n808wJYPC8hi1pEjcIUA4xrMhNJSCKzASAJEA8kiStE8JwkcT87ySlp00S2SukqtXaIwDbpRBIviCRsYxtJ/EeRxGWGogAnU46Mw0hrEyYJBUg8kCSemyTu5xQRApnMBExEAGCbWjtK1xGqoIIRDySJq676f0UJAgMy2Oa5ULnqfzDxP5eAABIQz2ZA/F9iAIsI0fc9LYJpHGhtwjZSYMAYbCQhCdu8aAyABLbJ1sAm09TSUUohFNjGNpKQhG1sIwlJSMI2AJJ4YWzz3GwjCUlIwjYAkpAgx5FxnJjaABgwGJD4l9jmgaJAaxOSKCVomWSaUgp93xG1IhWkgs1VV131XCRhmwegctX/AAbMs1ggc4X572XAPIsFMs8mni0A8X9VZhISUStdFEom07BmcgOMFCiNnfxb2AbANtM0odZwmaDroVYAJAFgG9s8N0m8KCQhCQDb2EYSALbBIIGBbElmI8eBaZqwjSSkQOKFszAACYAkkLGTCADR0iSi1o7adUQpSAKLxIC46qqrwAYJzBXmOVC56n8gAeIyB/+zCBDPJkAAgMDi/x4BYIsEJIGEQvTzBRpHxnEgnQQgCUnYPIB5TuK5ScI2EkiBnbTWsNfQklIKtRZAACiEJLABAIENAkmAAGPzXAwABgE2CAEQEpkJGBvsZBpHpmkEG0lIwja2iQhsA+b5khGAzBUJGCQkkWlM0Hczur4DAiNsrjBXXXXVsxjbANjmuVC56n8mByiByr9e8p/KAUpw8P+DAZCEJJwGjC2QqHWGSqFNA9M0EjYAIF4wA+K5SeIKIwkAMskccBNuldr1lFq5wkgBgG2QABBCEjaAeU7igULifhEBQGYyjQOtTTgTAUjcTxIAtgHzAil5NmMnAFIBgtJVSvQoKrYA8ZzEVVdd9bwkYZsHoHLV/1wOIPkfycH/R5mJJECUEgzDRClBrT21BCVEG0cyE4l/gQHx3GwjiQeSEyc0G2HshlSQRETw/NgGQBK2eVFM04RtpnGiTSOZjYggEImxDYAkJJGZSLxgDh5IFAAioNaeUueYoLXENqUEtrnqqqv+1ahcddW/WwAAyf91krhfa0nXVTJNtkYU0XUzulKZpolpGrHNAxkQz2aMeE6SeG6KICRsM44jjCNRC7X2hDokYe4nACRhm+fHNghCgW1sk9mYxonWGm4NBBGBEGkDEBEA2MY2Ev8C8UARQUSh1kKpHWnIbEiFKIFtrrrqqn8TKv8CSdgJAIjnJF50ASRX/V+U/H8kgTEKA8I2AohC1wcRYpomWmvYBgkADMYApEAACAHieVngFAqQhIDMRhsTWqI0tVYoBSkAAWAn95MEgCQA0gkI22Q22jgyTSOZBkDBs6QTSQDY5jkJO5HE/WwjCQnsxAapUKJSaqV0HQBpABEBNjiTq6666t+Myr/ANiCePwPiRWOePwHmqqv+V7K5TEYIMJdJlNqjUtE00qYRZwLgTAghibCxjQSSeEEkc4W4nyQyk/WwYpoK0VVq7YkIAGwjiftJwjYAdjKNI9kamYkzyUwkIYkHksQLJ+5nG9vYJiKwIVToyoza90QJWibmfsaIq6666t+Nyn8Zc9VV/ycpkYTMs6TBCEXQ9zOyVto4MAwD97MNgCQAbCOJ50tcZhswkgBQCICpTWROlGmklkqEKKUHQBK2yUxaaziTNg1kJpmJJCQAA2AbEJJ4UUQI2wBIQhKZCRazfoNaO4Kg2TgFBFddddW/j20AbCMJgMoLZJ4teLbkCvGvpuRZHFxhrrrqP4skbGMbSfyncIDMFcFlMiAyjWVKFOh7ZlGYxpHWGi0TB1QF4t8nQsjGmUxtwDawQhIRAUBmYhswkgCIEJIAkIRtnj/zgmSCJEAYA9B1PaV01NojREuDwAIQtrnqqqv+7SRhG0k8E5XnwzYAIEDgAAAMCq4QmBfCIABzhXkOSrAAcdVV/1EkAWAbSfxXcQoEYACcwoAUALQ0uKBSKCp4mshpxG40Q0gEL4x5IEk8N0kIQCCJ+9mJDWAkIQnbSOKBpADM80oQgHl+koJtQNTSUWqhlEqokAoALAMgG3PVVVf9W0gCQOYy8xyoPBfbPAcLECAgwTyTuEKAeR4yV5grzPMQYABx1VX/kSTx3Gwjif8sNlgCQIAAIWxjgw0gCNH1hdJ1jMPINA00A4LgP4YA80DmCmNzmW0AJAHCNs9igQASZMC8YIFClFLpak8pBRC2weYyCYDEICMHV1111b+dbZ4LlRfKIIMNmCvEczLPlwVKwIAB8ZzEZQLMVVf9BxJ2IglJ2Oa/isxzsM39JAEQUXCaUDDrO2rpmMYVmQOJCQVSYBsAKbDNA9lGEiDAPDfzorNB4jmJZxI4AIMSHEQETpOZSKLUnlo7ogROk2kkni8hsLjqqv/ZBJj/XgLMA8mADAhJ2OYBqPynEc9mQFx11X8NIQkA29xPEv9dJHE/p7ENgCRq7agFWgvG9ZpMiICIgjPJTCSegySuMP9+BsRzMs8mQGABkGlsiFLp+56kI0pBEqlEEpKwzVVXXfVvJQDAPAeLF4DKfxYlL1wCwVVX/ccSYO5nGwBJ/E8iiQdSFLroCXWMw0BrA5lJSAQCgW1sIwGI/1gGxAsihA0GUKGbdZRaUQSRgSRsIwlJANhGElddddW/lrhCXGFwYCXiBaLyn0ZcYUA8L3HVVf/xzP8WkgBhAzYGSi0oeqYJ2jjhTEwiBwCSAAMGxH8c8YLYYJug0HUdUQpRK4ogbcDYPIttACRx1VX/O5n/XgbM85DAAOb5oALYRhL/oSyQgQCS5yUus7jqqv9fAkjSDVGQAlGwjW2iFPoyI2uljSPjOGCDJMCA+E9h8SwyAE6AQkQw62aUUlEIA2nAYIPEs9hGEpKwzVVXXfUfQAYAzAtABZDEfwoLZCAAgAQAAgAcvFBKnj+BxX8rJc+fwOKq/wZKzBWSuMK8yBz8V5CEDQJsAwYAAklggKCUjlCHSk8bRkwj00g8F/GikgSAnTybAAECwDZgJFFKIaKjlI7adSQmAUkA2EYSDySJq676X0nJv4uDfx+DzP2EMOa5WVxmngM1EA9krjBgAMS/nQAAAwDBfwwDAOJ/HnOFuOq/kJLnZP6nykwkkAIpsEESRthCErZpaaSCIuh6MY0jqRHbSFxmG0n8SyTxQFJgm/s5jSRssI0IohS6OiNKB4IhGxEBQGaSGEkEwja2kQSAba666n8VmX8/A+LfSjIIQADIgAQ2BuzEgBDPB5UXQIAQJkAAwk7+1SxA/NskL5AAAhz890heIAkQOLjqv4gDlIABY/NvEPxXkAyADZAApAEEgG0AJAEgCdVCV0S0oI0jrU08m5GCzARAEi+IbSRxv4ggM8lMJJBERKHremrtKaWQNg0jCdvcLxAYjAGQxP0kcdVV/6tYIAMGzL+JAiz+bQJspAYW95O5TEACFmDzfFC56qqr/sdLJyHRdT21FKZxZJhGMhNlEiEiAtvYJiKwzQNJQhIAtrmfKEQYCPp+TimFUgIQmUkKJGGbq6666n8sKlddddX/eKV02IltFJVuFkRXadPENIxkJpKICJ7NANhcZpv7SSCJzAQXSunoup4oPYGwEzApsA02SFx11VX/89gGoPIvsM1VV13138s2ICSR2ZBELT1d6RljzTgMZCa2sY1tJJ4/iUYCECWopafWnlBFClomGBBIAiBtxFVXXfU/lW0qV/0nEFdd9R9JgG0MSEISaZNOVCqzjR5s2jgyTSOZDQQ2IANCEjhQQESh1kqJDhAgbGM3EEjCmMwEiYjANlddddX/LLZ5JiovlLjqRSOJ5yRsrrrqP4aNMACSuJ8QSCgCGehEqRW70ZwAOA0IKZAECAWEBAhbACBzP2MAJGHANlddddX/PJKwDUDlhbAA898oeIEsQPx3kcTzJ0AAoOQ5GQAQOPivJwBQAgYMiCvMFQIH/ys5AHOZzL+akn+Rg/8OtoAAjM0zCQQYWgMMEEgBFEIGhIoQwhjb3C/NA4j/FkrAPCfxr+Lgqqv+Qzi4wiDzr2bxb5eAcBZekJDBJjHPB5UXyoD4b+Pgfx8DBgDM8xJXGBD/tQwAGEieTYC5QoAB8T/FMSUvqTXPcOU2d7xw4jKLfzUlz5/pMdcpAQFwwYUDgv8qRlwhHuhGJh6mkb/xjEsEADaAAAFgAwIbQPzPZK4Q/7IEAAIAZLC46qr/OAKL/2oGhHjBDIAkng8qV/2nsM3/SDLPyfxnC6DDvKgSGBEAD9PIT/V3cUKNCfER4zX8fNvkP0fygrxkDPxUdw/3+5TxNN/fdvj3qpjCi64BEwLgrcoBX92dpWLOufAOww08xR3Pj23+K80xD9HIaTUALhI8LXuOEC+cAfOiSUCAuOqq/09knsU2AjBUrvp/xkACAAkEYP4zvU4c8d39Pbyo/iZnvPlwIwDvUPY5oQZAxXxo2eXn2yb/V3xyvcAH1Uu8qL5lOsbnT6cAeJ+yR8UAnFbjXcsenzud4r/TS8Saj60XefVYMsc80IT4q5zx7e0Yv9Q2Mf8RzFVX/X9lGwDbAFSu+jexzf9O4jkZEP9TnXXhgc5RuOqKcy480DkqkrDNf4f3KHt8XneOwvNXMa8QK14hVvxq2eTDhmtYcdVVV/1bScI2kgCoXPX/WPA/3fe2HV4sBl49ljzNHZ8wnuGqKz57OsWGkkdo5Ldyg29rxwCQhG3+K71UrPm87hyF53SEELDAPNAraslxNe4h+PcJrrrq/yvbPACVq/6LGRD/vQJI/rt8+3SM72o7vCBrgvuNiI8dz/D/xYeO1/A3OeMF2aNwvztcedfhegAk8d/pA8olCs/2Q22br5xOcI8rANdr4m3KAR9adjmm5BOmM9zjCkr+/QyIq676/8Q2ALaRBEDlX6AwTgHmqv8oBgkMIK4wYJ5N/KewQAYEmOdlkMA8kwDzH2mP4DZ3vCiOK3mDOOR+f5VznuKO+71aLLlBEwDnXfnNXBCY144lrxwrTqpxwYU/yjm/lRv8S14jVrxSrLmGxi7B7+ec380FIP4r3OfKbe54UTxCAy8day6T+NW2yR7BcZnXj33ud7s7/jhnXCEATqvxOnHE/f4hZzzOPf9WLxZr7nePK584nuGB7nblG6fj/Hzb5A3LEb/ctgCDA5QAgLnfJuaNyhGP0MhpkkPEk9zzG7ngXheezYB4bo/RwGuXI27QRAHudeFvcsbv5gbJc3qlWHGLRgBGxE+3LZ7bS8WaR2rgfj/Rtkme7dViyQ2aALjk4Fdzkx7zRuWQmzVx1oVfapscEDzQdZp44zjiFo1sK7nowt95xm+0DY4QV1313MJgARK2kcQzUY0xIK4w5goBYBsQV/1HMmAQgHk2AwACAwgw/2oy/zLx/AVYPJv573SzRr6yO8v9Pns8xVPaMe73/vUSrx9HAPxNzvjr6Vq+vd7LK8SaB/oQ4PdywfuO17JCPLcbNfHt3b28uAYe6EPKHr+XC76p7fA/zeuUJZ9Rz3O/N8qb2XPPJYv3qXu8RKwBOCR4teFGzrtwv0+sF3iXsg/AhHj99U2AAPNvscDcL3nBbnPHt0/HAPMsDlAiCQwfVnb5iHqJDcxzGxHf1nb40ukEjfuJ+z1YI1/ZneUVYsXzc7crHz5ew5/mnPu9T7nEm5VDAI4QP922eG5vX/Z577LH/X62bbFG3O/96yVeP44AeIo7HjfM+JH+bm7RyP3udeV3cwHAFskXdud4q3JA8Lwu1sJnTKf4mbbFVf+/mGcTYJ5NQIpnkYRtnokwVxgwYMCAMba56j9LAg1oQAMakEDybOLfpgENaEADGtCABiSXOcAFXMAFXMAFLP73EA+0qeTr6n28Qqx5fl4jlnx8vQA0oAENaGwz8lPdXby4Bp6f14glX1vP8b+Fgc+fTnK/TZKPKLtAAo2Has07lH3u90Nti6e649/jNnfc7wZNfGY9zwbmRSEJUcCFr+3O8Ul1lw3M89NhPrRc4rPqRXCAAywAHquBX5rdySvEihfkek38cH83Lxlr/rP0wJd2Z7lFIw/0t54BsEXyc7M7eZtyQPD8nVDj67r7eNNyyFX/f5nnZPE8JAFgm+Cq/2YJJJBAAgAGDJj/eObZBIgrAhD/+4j7PVwjrxkrbnflO9o2Xzod5w9yzgO9czlAPKdPrJe4Xo37HRJ8X9vhC6aTfH/bYYk4rcb/Jn+YC34tN7nfu5cDblADkk+oF6lccYT4ynYcZP49frZt8kAfUC/xN/Nb+cH+bj65XuBNyiEn1Hhh3qXs89ZxwP2e4o6PHq/hrYYb+ajxGp7ujvu9d7nEIzVwvx7zDf29bJHc7+9zxldOJ/iy6QS/mwvu12E+vOzyn+UWjbxGLAG4w5XbXbndlV0HAF/YnePhGrnfb+YG7ztcx9sMN/B50ykOCAAEfFY9T8VcddWLgMpV/80CMM/JgADzX8NA8l/lfcoeb1MOeEFeZ30zjReFAfNAf5Iz3ns8wwEBwNe1HX6ku49XjRUAx0hu0cQzXAGowNuWQ+53hHjL9Q08yT33+/62w0/1d7LA/Gf72u4+1ojn5+9zxoeO1/Ci+oLxFK8zO6JiZpiPLZf47rbFm8WS+31r2+GcBQCYf6sfaju8aTnkNWLJ/eaY14glrxFLABL4o1zwjdNxfjcX3M82kvigcpH73efCWw83cskBwF8y489zxm/P7qDDCHjLcsiXTz0Ab1oOebhG7veLbZMPGa8lebaPrhf5uHqRn2ubfNJ4hv9MF114n/Fa/iLnAMwwANdp4q3KAff73VzwXsN13O/Pc855F766uw+AGzTxSrHiD3LBVVf9Cwiu+i9kwDwvAQLEs8j85zOQIIMMMmD+s51Q4yEaeYhGHqKRh2jkIRp5iEYeohFh/q2+uJ3kgOCBfj/nPNAJkvu9XKzZIbnfT7RtnuSeB/qH7PnhtsN/hRs08RCNPEQjD9HIQzTyEI08RCM3aOJf46nu+P62zf3erhzwdd15xBXnXPjmaYcrzL9HA957uI5vm44xIJ6fAF4tlvxAfzefWi/wQC+uFQ/VyP1+pG1zycED3eaOx2fP/V4s1tzvLcsB9zPwOdMpkuf0ddMJ3m+4lg8dr2Wf4D/Tl04n+Iucc781AuAtyyHBs33zdJzn9kttE/NsLxYDV/3/YYEFFs9D5oWhSsI2tpHEczIgrhBgkMHiqn8L8fwZABAAIHAAAsx/HgEABov/fQSI+02Iv84eSKAACcBFggeqMpjLbtHEA/15znl+/iDnvE+5xP8u5iunE7xtHLCjpAIP18j9vqod4xABAQ5AgPm3GhCfO53iG9px3iwOeY1Y8nKx4owaz+1D6i5/5xk/1zYBeKhGHui1Yslj+nt4btdr4n7HSe73UI3c7xnuuMuV59aAX81N/iv8cm7y/DxUIw/0QXWX9+USz60hKgbgBI2r/jsIEJD8V5J5gSyQeUGo/KsZEFf9RxLPSQCAAPN/zU+0LX6qbfOCNMSLztzvEDHxr3OCxgOdd+H5uc+V/wqfN53iidnz/Fwi+Ne66MKPti3ev+7xQAcEP9g2+c9w3oXvbTt8b9sB4CEaeYNyxAeVXa5R437vX3b5ubYJwDVqPNBLxpp/jTM07nfehf9OS8Q5F56fazTxQK8VS676n8qA+V+EyjNJAsRzEji4wlwhrgIw/7GCK8S/n3ihHACAAQDxX+kZ7vidXPDvY8A8kLmfgOQFM2AARsQDVczzUzH/Ff4mZ/xJzvn3sM395pg3K0c8ty2SN4klP5db/Gd7uju+dTrGz7VN/nB2OxUD8JIxIMDA2uKBfi8XXHThhfkbz7jfgLhfh/mPVnkhZB5obQHi+Vk7uJ+Bn2tb/Ev+LOdc9Z/BgADx/BkwlwkwgPifxjbPRLUFiOdPPA+LqwAK//nMv414bpIAsAEB5tks/ldR8oKZf1kBCgDnXXmgmzTx/DxEI/8b2OaBPrDucr0mAEbEgcUJJQCfUC/xS8MmE+I/wmfW8/xEbvMP2fP83O3K09zxSA0AVMwMs0LcR+GBfrRt89NtixfVvS6cVgPgZk28IA/TyFPd8YKI5+9aTTxfMpA8r8bzcx/B/QR89nSKsy5c9V9MyRUG8wIIZJ5FgMX/VJIILLDAAgsssMACi6teABdwARdwARdwARdwARdwARdwARdwARdwARdwARdwAQsssMACAMy/iQUWWGAhAiywEIEQkpCEJP5XkQEDBgyYfzUHuIALT8g5D/RG5ZDn563KAf+SB2vkZWJNxfx3sM0DnVLjQ+ol7vdjbZvPaae530M08i5xAA4AwAAIeIlY80gNvKg+uO7yAfUS393dw0vEmudnA3O9Ju63T7BCAPxVzkme7S3KIc/PgzXykfUiHeaB/sJz7ndCjdeMJc/tGjV+dXYHP9rfzUvGmvuNiPstMNskD7RJ8sqx4vlLwIB5FgFqoAZqoAZqoMZfZccDvVU54Pl5gzjircoBV/0nUAIGDCSogRqogRqogRqoAQYMmMtk/iexzQMQIECAAAHCBhBXvTAGDBgwYMCAAQMGDBgwYMCAAQMGDJgrAhAg/v0ECBAgQICQgudmm/99DBhI/m0MGDBPcscdrtzvNWLJR9RdClcU4GPqRV4zlrwwn1gv8Huz2/nZ/k5+rr+LY0r+JZJA4j/Lx9WLbJEADIivaSf46bbNk91zv4+uu8wx9+sxP9DfzS/2d/Ibszv4yu4s/5JXihWfXC8AcJ0mfqa/iy/szvGysWZHSYd58Vjzbf09bJPc709zzv3udeGPc8H93jAO+cR6gRnmfg/XyLf39/IJ9SK/OruDl4019/uJts0DfUl3lheLgfvdpIlv7+6hx7xKLPnu7h4qBuCsCw/0YXWX+x1T8k39fWyTPA8lL5gAAQIECBC/nBscIu738fUib10OeKDXiyO+pr+Pr+/u43v6e7hWjav+MxhIQIAAAQIEiCsMGDBgwKDkfygqz8U2VwgwV/1XEWD+M9kAAsz/fsl/lG+ajvMF3Tnu94n1Ah9YdrnTlRs1cVzJC3NSjQ+vu9zvxWPN28Y+39WO8YJIQhLiP8fDY+Jdyj73+6G2w92uAHzldIJv6u4F4Bo1PqBe4uum4wC8YTniNWLJ/d6h7PMt0zGe6J4X5AnuucMdD9IIQId5j7LHe5Q9XpAEvn06xgN9/nSSn+7voscAfETd5QPqJW53R4+5RSPiiodr5DiN+/1lzviJtsXblQMAbtLEL/d38HR3JPAgTVTM/b6jHWNCAPxRLvgALnG/D6u7vF054BLBQzXSYY4QG5jnz7yoVogvno7zefUiAJskX9fdxxfUc9xJ5RSNa9S43yvECnPVfywDBhIQ/4cQtrGNbWwjCUmAueq/ioHkP4ttAMCAAbCNbf73CiD4j/D9bYffyA0e6LiSF4uB40pGxJdOJ3lBJkRDPNAhwQtjG9uY5ySBJCQhCUlI4l/rU+p5KgZghfi6dgLb2Obnpg3+IXvu9yF1lxNqAKwtntshwQtzycHbDjfwJznnRZHAF06n+P1c8EB/lzM+fjzDEnG/OeYRGniQRsSzfc10gt/MDR7o08bT/G4ueKCHaORhGqmY+/1C2+SbpuPc7zdyg7/LGQ90nSYepYEO8/c54yunkzwvAQDiX+O72zbf2bZ5oB0lj9HANWrcb4n4qOEa7nPhqv8oARZgIADxojP/wxFc9X+eJB7INlc9WwLvN1zH103H2XXwQE90zzsP1/NHOecF2XPw2eMpRgTAb+UGP9W2+O/yCrHiDeOQ+/1g2+E+Fx7oK6aT3G+b5CPKLgC/mRv8RNsCYEJ89XSCO1z5l9znwtsPN/BB47X8Ti44Qjy3NeI3c4O3G27gW6ZjPD8/1bZ48/WN/HTb4gjx3P4mZ3zweC1fPp3guR0SvPtwPZ82nubx7nlu51z48ukEHz5eQ/JsCbzneB2/mRuYZ0vg13KDdx2vYzLPh/m3+qzpBO8zXMvv5YLGc5oQv5qbvN1wA7+WG1x11YsI3fSYtzNX/Z8miQeyzf86Sp4t+bcJQGDxgnSYh2jkhJJ7XbjVHS+qOaZiDgheFJJ4UdnmX0sSD2QbANtI4oXZ0cTKwUDwb1GAh2jkhCYCcd6FO1xZIV5UHeZmTZxR4whxpysXXHhRnVbjRk1sktznylPdYV64k2o8TCMGbnXHORdeICVgwPybuABii+RGTZxQcsHBna4cElz1nyGACdQA8a8XXObgv4Mikc39bPMA6KbHvJ256v80STyQbf5XUvKcDIgrkn9ZAAKL/ykk8aKwzb+WJO5nmxeJkufh4IVS8kJZgPg/RwkAGBD/ag6u+q8WwARqgPjXCy5z8N9BkcjmfrZ5ACpX/Z9nm/8THIBBPJN4tuAKA+Z/C9s8P5L497LNv8xcJnOFAQMAAgRKcPDCmRdIAgMIMMhg8b+eA8kgAcI2V13134jKVVf9ryIwz58MiCvM/2a2kcR/OpkrzBXJ8xLIYPH8JS9cAgUQYP5vEGAguMwghG2uuuq/CcFVV/2rGZT8zyKuSCB5XuI/R/C/moNnMyBAgLjC/MdJALD41xP/s5hnMc8iiauem/gfQw0EEPzrif/hCK666l9N4OB/HvOCmf9tbGObq/7nss0D2eaq5yb+x7D4tzP/w1G56qr/C5T89zAgwPxnsc3/BJJ4fsx/NvE/mW0kYZurnpsA898vAAPmOSUQ/B9B5aqr/k8QV5j/Wub/Awkw/03M/3S2uer5Mf9zmf9jCK666oUyyPyPZ3FFAALEcxJX/dvZXHXV/2IJmOckIHjBxHMS/8NRUfJ8WYC46v8Sg8y/icwVAov/kSyQgQAAxPOw+NczyPyLLED832RQ8nyZ/zxK/nMILK76z2KQ+Z9LgPiXiefh4H8oKi+IDAYQV131bAYZHPzPIzAg83w5+E8lg8X/Vbb5zyCJB7INAEr+85grxFX/CWTAgPifxYAAAeZfzcH/YFRIXiABBDi46v8CgQVKIPm3CbD4n0tg8R9LYIESSJ6/AIv/m5L/Fg5QAgbMfzgBCFy46j+SwIASEP+zJFDBAZj/Y6hcddVVV1111VX/2xFcddVVL5Qkrrrqqqv+h6Ny1VVXPV+SuOq/niSeRcI2V1111b+I4KqrrvoXSeKqq6666n8wgquuuuqFkgQAiKv+e9jmqquueqGoXPX/iEHmiuA5WFwmA8lVz2YblAiwg+dgcYX4X8sBmMtk/kNZ/FvYRhL3k8TzF7xwyQsWAKDkP42DF0rJv4YNEi+AAQABAov/HgYCLJ5F5r+GAAPJ/0pKwLxA5oWhctX/IwKLF86AAPP/nW0kcZkD24D4v0lcZvFfQRIvjCRedAKL50sGzPOXPH/Bv11yRXCZEhw8X0oAwIC5InhhJJ5FAhBXGNsAgIEAARb/fcSzWPzXMIj/A8wLJl4AKlddddULZJur/r9J/v0SCP5lBsyzJS8qm8skcdVVAMFVV1111X8hSfz/kPzLzBXm38o2tnlOCRgwV/2/QeWZJAFgm6uuuuqq/yy2eWEigmeRsAWY/9vEfywBAsRV/28QkpDE/SRx1VVXXfXfQRLPTeJ/qeBfFvznEFf9v0Plqquuuup/CNvcTwLb2MY2knj+DIir7hcAYPH/lwDzvMT/YVSei23+dcwV4qr/AyyQAQADAsRzEGCuuuo/hQ1gjAEDRhIgnpcB8d9PPC8D4gUzACCel/nXMyDAgPj/STwnAwLMFcEV5goB5tkEmP9aAswLJy4TGBCAeW5U2/zrCTDIgPlPY3HVfzUBAgAEiOdlEP82Fldd9cIZACwAUAAGxPMnXjDxX0P864n/WAIABBb/b1kgAwIAxLMJHDybeU4GGTBXiH8Vi3898ywOUPKcxP3sRAIjwBjzAFT+TQSYKwyY/xyVq/4bOHiBlICB5N+mctVVLzqBxb+Zg/+xHFz1H02AwcGLToC5TAkkYED86xVA/Ls4uJ+4wgBKAGxzP/McqPybGTBgIAEAAeKq/ysCMGCeVwLBVVf95xMgILnqhQnAgPn/S1xhnpMAAcnzEgBgAMCAAfHfQQAOHkhKDIAA8wJQ+TdJAMAAgLjq/6Lk2QIwWCBz1VX/dQyYq/4lyVUGzHMSYMA8f8lzEv/tlFxmcT85sBogXgAq/1biAcRV/9uJK8wLJp5NXHXVfwkZACyu+tcSYP7/MC+QDAYQL5AFCsCA+e9h7hdAigcQV5jng5CEJABs85zE8yewAPGckqv+tzJgnpeAAAwkyPzvJv71BIir/ptYYPGfR0AA4v8e8/+TgAAEGAAsQDyvAILLZK5I/k1k/v0ECBApnsVKAMC8AFSeyTYvOgEGxHMKnpMAc9X/BeY5if+dzL+euer/MgPmqv9LDJgXjQHzbOZ/LvNCUHkmSdjmXy+A5DkFAGCu+t/OgHkWC2QAIPnfKfjXMWCuuuqq/60EiOdlwDwv8b8QlWcSVwgAYcwLZp5T8JwEGBBgrvq/RIAAgMr/KjJgcPKvIgCBxVX/1xhkwIB4Hg6u+t/GIAMGxLOY5yWeSYD5n8CAeE7mRUINhG1sEEKIK4QRz58BwOL5EwDIgABz1f8hDlCCC/965r+EDBbPyUCCzL9eAIXnIIPFVf9bGWTAgHm+lODgqv8tDDJgwDxbgngBAjAgAMD8dzP/JlQASdjmgQQgsPkXiGcLwIABAQYAEgiu+j/EAZj/uQwIEJepAQkAiH89gxIcgABz1f8FBgwkEICABASIq/43MmAggQAEiBfMAICB4H8xqm3+YwRXCBCQPJu46qqrrvqfKQEA82zmqv+NxBXmCvMvMyCuSP4Xo0rifrZ5Hg6uEGBesOQFE1dd9V/KwRUCzLMZEP865vmyuOp/MwECBJhnEwAQYPFsAsxV/5MJCMCAAfEvE/9hLP4bUSUBYBtJXHXV/0kWSPzbiKv+DxJIAgJIQICwzbPIYAEA5qr/6cyzif9nCK666v+0BAwIECD+bcSzmav+LzDPFgDY5qr/zQwYABD/OcT/UFQewDaS+B9Dyb+ag6uuQsllDi5TcoUA8W/i4Kr/QwwIIACABAwEV/0PpuSFM/95givE8yf+G1FtA2Cb/3nMv5qSKwQGEFf9f2AQgLnCXKbGFeLZxL+KAcRV/9cILC6TgYJkbJ7NXPU/knn+zH8N8T8Q1Tb/c5l/FwEWV/0/IHOFucI8LwECi/8YAsxV/3vZAAIDGCQwV/2PZsC86AyIfxsDBoLnYPE/ECGJB7LNfxwDBsx/nQQMGCz+ZxFX/SexuMJA8l/DXPW/nYEEzGXmqv/xBAQvOvH8CRAvnIDgfw4D5gUgeC6S+I9n/uuYZxP/s4ir/rMIMC+Yueqqq656NgPmfydjm+dC2AZAEpL4D6Pkv52S/3nEVf8JlFx11VX/XyT/PwkQICTxXAj+0wgQACD+64hnE/+zJGCu+s8gQFx11VX/n5j/Nyz+BQT/WSyuCED81xEQgMDiqv8nLK4IQIB4TuKqq676v0JcIV40AsT/OjJgkEHmgWzzXKiSALDNfzgLZCB4wQyYfx0B4oUT/z0MMv8iB/93GWSeLwf/aSyQgQAAxPOwuOqqq/63E1eYK4IXjbjCgPkvpeTfRDyAuZ8kbPMAVP5TCQAw/7UEFv+jKcHBVf+RBAZkni8HV1111f9yDlACAsS/jgADAgQk/9NI4n4yz0WAAWEbIR6AKgnbANhGEv+hLEA8mwADgBIw/3oGDAQ4+J9FYIESSJ6XAIHF/x0CAAxKIHnBgv9cAourrrrq/zAH/zYBTKAGiP9SDpCBxgsiQBYvnACQhG0egCoJANtI4qqrrrrqqquu+l+HsI1t/jvZ5qqrrrrqqquu+jejZib/XWwD5oEkcT/bXHXVVVddddVV/yIqV1111VVXXXXV/3ZU/ptIIAkIrrrqqquuuuqqfxeqFTxfBqd4NvOvpgQADIgrBIABDJIA8/wFL5DF/0wGGQAInoMFMpcpeTYB5tkEFiD+dzDPYoGCq6666t9DoAQMGBD/MvNsAgsQVz1QAgEWzyLzX0IJAAQvjCWePwNGJDh4PqhO8Z/LgAHz3CTxwoiCbf53EVi8YObZDACY5yT+9xJYXHXVVf8e5ork2cQLZ55NIMBc9XyJZ7H4L+HgX2IA8ywKYwsMCgADAgyI50LlfzhJZCYAkvhfzwKZq6666qoXzIB5NnOFuer/D6e4n1MoBDYgng+C/yaS+NeyzVVXXXXV/3kCMACQgAFz1f9HAsQVAsQLQOW/iW0k8cLYBkASV1111VVXXfX/jwHxIiC46r9QcNVVV131LzIPEIC46v8zc4V5Iaj8pzH/Etu8MLaRxP8tAsxVV1111QsnwFx11YuI4D+UeBYBGDBXCBAgIHhRSOL/lgQAxLMZMGCuECBA/M8krjBXXfXfTgky//cIEP8zCQAwYJ7NgAFz1X8CJQAWLwiV/1DmWSxQAMkV4jkJMC+UzPNnQGDxv5IFEleI5yQw/4MZZCCB4F/N4n8smRfM4OCq/4kM4t/A4OCqfy0DBhkAMCAgAQCBAcRV/7FsAIMENghsAANQ+c9kAYXnSwkIMGCev8bzJwBA/K/l4H8HcYW5TAkkYMD861X+52o8fwLEVf+TNf51BAgwIK761zDIXJFcISABcZkACwAQYK76j2AAbHM/Y2wDEPynExD8p1Dyv18AAQT/c4lnM2DA/L+j5Kr/icy/nrlM5qp/q+TZDBhIwIABAwDiqv9YkrifJCQBUPlPZ8D8xzIAIP73S/5nM2CeTYD4/8UAgLjq/xID4qr/KAIECBDPZq76j2Wb+9nmmaj8Z5O5zOJ5GTAviCTuZ5vnZED87yIAwPzLxBXmfxYB4v8fA+Kq/0vMVf8WAgAEmGcTIJ6Xueo/jySeieA/mwEDMleIZzMvKkk8J/FsAsT/DuZFY/5nECCezVxh/v8SAMhc9V9NgPiPJ64w/zMYSMCAAfMvM8/BAsR/PAMJJGDAAICB5Arzv4cA8T+TAPGczPMjieA/nQAB5j+KbZ6TAfM/n/nXMf8ziOclrrrqv575zyEuE//DCDAgQLxw4r+WAAMCxBXiCvG/i/mfSTwv8QJQ+S8jrjCXOUAADTDPn3hOBkASIJ4vJTi46j+KAfMsFsgAQPJ/iwHzvAQEOAAAc9V/J/O8kn8dAQEOrkj+5xEAEDybAfO8BAgACP7ziSuCZwvAPJv438H8z5U8iwOUgAED5rlQ+a9i8bwEFF4g8y9T8pwMSnBw1X8GAQIAKv+3FF4w8TwsrvrvJq6o/NuI52DxP4PAgHgmcUXhv5/AgHgm8WziMov/0ZS8QA7+5xIgIHg+qPx3sgAB4vkxL4hByRXmOZkrDIir/hM4QAku/OuZ/7FceMHMVf8DWYAA8a9n/mcTGEA8W/CCJc/L/OcQGEA8L/E/mhIwz0s8mwDzryVeOPOcLJB50VmgAAsQz4XK/wjmX0+AAfN8yWABAAEYMFf9B3EA5v8Wc9X/Vub/JvGczPMnIADzX0f872YggQAADAT/41kAgHkuBP/txL9fAuaK5Kqr/mMJEFf9XyP+5wsgAPHCGRAg/usEEID438WAgQQAzPMn/peh8t/O/PsFzxY8r+RFI0CAAXPVVVeYq/4vMv/zJS+65L9W8r+TAIAADARgwECCBBYgQEDyH0WAeTaZ/0hUrnouBsxVV1111VX/x8iAAXOFAQMA4jmZ/2UIXiCDkv9fDJhnM/96BiVXXXUVgLjqqv85DIhnC55T8GwGzH8k85+Kygsi/vdT8nw5+BcpAYG56qqr/s3MZUqexQLE82eQAcDBVVf9h3KAEgggAYDgeZn/haio8YIJlODgfypJ3M82EpfZ5gVSAgKDFDyQbcAAgEHJv55ACQ6uuupFZ1DyfLnwv5aMJMAAIAPmBbENAEoAsABx1VX/PgIMFgggAADxbAYMSp6TeA4Onh/zgon/dFQwL5z4n0oSYO4nCTBgXiQCZEQAYBtJgDEABsy/jbjqqn8983+LkQAMmBeNeTaBDAAWV131bxM8B/MAAQAYZMBAAuLZDAgQ/1bmeQkw/2EIXijzP5bF8ydAvHAGAITNAwgAIwDA/NuYq676V5FB5v8ecYX51zMAIDBXXfXvkIAB82wCxPMnnpf5j2b+QxH8L2abfw8hhHge5qqr/osZMP8nmf8A4qqr/n3M82fA/B9A5X852/xbSAKEEAC2AXHVVVddddVV/wtR+f/Mxjwnm6uuuuo/kAEBtgGQxFVXXfXvZ5v7SaLy/5RtLjPPxVx11VX/sWxjG0lcddVV/362AbANgG0q/5+Z52AbADBgJK666qr/ALYBsI0krrrqqv9w/COCSGbFtAVnugAAAABJRU5ErkJgggAAANNqdW1iAAAAJmp1bWRjYm9yABEAEIAAAKoAOJtxA2MycGEuYWN0aW9ucwAAAAClY2JvcqFnYWN0aW9uc4GjZmFjdGlvbmxjMnBhLmNyZWF0ZWRtc29mdHdhcmVBZ2VudGhDYW52YSBBSXFkaWdpdGFsU291cmNlVHlwZXhTaHR0cDovL2N2LmlwdGMub3JnL25ld3Njb2Rlcy9kaWdpdGFsc291cmNldHlwZS9jb21wb3NpdGVXaXRoVHJhaW5lZEFsZ29yaXRobWljTWVkaWEAAACranVtYgAAAChqdW1kY2JvcgARABCAAACqADibcQNjMnBhLmhhc2guZGF0YQAAAAB7Y2JvcqVqZXhjbHVzaW9uc4GiZXN0YXJ0GCFmbGVuZ3RoGgACDmRkbmFtZW5qdW1iZiBtYW5pZmVzdGNhbGdmc2hhMjU2ZGhhc2hYIBTHXIhOaCwkJ6g2GK/ucCXGHdTh2IZ9WAx/iQhtViInY3BhZEYAAAAAAAAAAAJEanVtYgAAACRqdW1kYzJjbAARABCAAACqADibcQNjMnBhLmNsYWltAAAAAhhjYm9yqG9jbGFpbV9nZW5lcmF0b3JvIGMycGEtcnMvMC40Ni4wdGNsYWltX2dlbmVyYXRvcl9pbmZvgGlzaWduYXR1cmV4TXNlbGYjanVtYmY9L2MycGEvdXJuOnV1aWQ6ZjdmZTQ4M2QtM2VmNi00ODAxLTkxZTMtMjc1ZGE2NGM3MGRmL2MycGEuc2lnbmF0dXJlamFzc2VydGlvbnODomN1cmx4M3NlbGYjanVtYmY9YzJwYS5hc3NlcnRpb25zL2MycGEudGh1bWJuYWlsLmNsYWltLnBuZ2RoYXNoWCDbH+SpqOW0IrAi8/7CMBpVeQ0LGX4fX8RyprQ7+LCrGqJjdXJseCdzZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmFjdGlvbnNkaGFzaFgg6pytg52E6zWttTZL3tT3+5pYcH55CUwzop9vPRp8nAmiY3VybHgpc2VsZiNqdW1iZj1jMnBhLmFzc2VydGlvbnMvYzJwYS5oYXNoLmRhdGFkaGFzaFgg85BNHEp3zO4lQOHeUiRGEGO9QW+qfssCnwacxhSpgIJpZGM6Zm9ybWF0aWltYWdlL3BuZ2ppbnN0YW5jZUlEeCx4bXA6aWlkOjg5MmYxYzAyLWEyNWEtNGUzOS1iNzhjLWRlMjFjODNlZjc1YWhkYzp0aXRsZWUxLnBuZ2NhbGdmc2hhMjU2AAArS2p1bWIAAAAoanVtZGMyY3MAEQAQgAAAqgA4m3EDYzJwYS5zaWduYXR1cmUAAAArG2Nib3LShFkSgKIBOCYYIYNZBT4wggU6MIIDIqADAgECAhAhFbQSuCEYC4X7dTSrexLYMA0GCSqGSIb3DQEBDQUAMCIxIDAeBgNVBAMTF1NpZ25pbmcgSW50ZXJtZWRpYXRlIENBMB4XDTI1MTIzMDIzMjQ0MFoXDTI2MDEwNzIzMjQ0MFowODEOMAwGA1UEChMFQ2FudmExDjAMBgNVBAsTBUNhbnZhMRYwFAYDVQQDEw1DYW52YSBTaWduaW5nMIICIjANBgkqhkiG9w0BAQEFAAOCAg8AMIICCgKCAgEApnfuODbAtDvbB5937Nn54st5dmWQKcTuyUaJ9ATc83VWZnW2kGqTGYgYZJp3jvpEdi16BdpoJROFWgrFg1CBbl6SE2p0S+XEG4mowO4q8rpQLis+Hp1C2Yz3W9oHLYEg9EAdPWPD2e4ezUUt++kEmK2Q37MlPV79j5Xet7oy8OiPVAuuDd5DrCEiOPy39TBCEA46N7tn+BMbmte04Y67fdgci5wBBOjJFZ9UraXQW8lEr/KzTz0xZaSI41hHy2yXknMW3OaZqZQsnPAaJrdL9xcOG0Sg9n2GQssKpwAZI9zAIIdH2tPc0ofbwWY3pfVVpsWLMVvwsUG73gv7FRTk+VMS2jdL1vLLeOHejU0d+bFTb/YcNyo7ZeE2PLVHK86PQvA8wgTyiJgFtuqtzCCJwKIkyE8++96oDE7riHQtIzRNErBMdnOCtVs0l/zSrZDh2aTQMruN62ckEYjuJpEwmrJN4TRmcGEiI/r3JmsK3Hd9J4rCRsPyTKYYI7d35ngFopQ4kITrgv8GEJtmFRCH91AJurrwP+RcK5dIZrlTm3b7Bw1VLey8phXrBL5djJvdbE5/yc7UOgTPHzQbs4pFTcOg3udlJNtEDNySFkr6Sq/KQx/F4F2bGtQYfW8EOLdZ+0se9z/u1+migHTkUV+mx+pEn3RXjv2Z6GnGqwg/LRECAwEAAaNWMFQwDgYDVR0PAQH/BAQDAgeAMBMGA1UdJQQMMAoGCCsGAQUFBwMEMAwGA1UdEwEB/wQCMAAwHwYDVR0jBBgwFoAUlSthd8PVntY6xjUCSoDP6UGZVa0wDQYJKoZIhvcNAQENBQADggIBAAYEfdaZ4xJvNOFf+t2dWbhQSMQX25nQ+8E2MABDJKxw9+mMqxW59scQx2qvpfsRgsNuTkJWfFfGnVxxLzMDX3zmXGID4YQ1kK5bfDKbKqNToWKWFiSILhIItbE18C4nsS8DVgW1wIKO1pKwQZQ1HsMP5DaeP2FnxaraPtOMtFzZS4//++KEzj6smVgHvrS/rjhLhouj/iX1dqlN1jR3rJIoXz752HuzW3BJGG48gGWqaeymswT71Gvit1U0YsqgR6rBI8ms9wJCX90Q5a2SDzXy445NkPjgoURQeDt6Yh6TScxLe3iwTsDIPEQnpT09V4An/Rk2bRIHodmYNEWfeZnFYIT8yTQPHhcSDUzt+2hRZhSZs0Wt4Xn2DxCz186gGLb96hzPvInMhIx5bVrFauw/DLAkrxBeoBsqBrAuBQLLvtrrpGek9JobeeM/H24AuL/ybVrZ703aLBXgbvQQRtjJY7jVwyq5O0s2RdI7Te3zZ7xDKCheDn3yvlMY7jaI27egkAx/53T2cVZ9XqKmalnkvzIXezkhsu8bKS36euzs31veoQmhLzxQAET/HSN/0Q28zJPermKgjG7U31OoVy/WZpuy1veOlKUDf2SmUES7EpiuGh5h1P6jtnme7DmmQRWobkVJ4xjSUBDK3m992S1oGmPJZYdTMeRLc5UTqCHHWQboMIIG5DCCBMygAwIBAgIUMEIzlLUXKM1Jcc3KeTvF6zmje9kwDQYJKoZIhvcNAQELBQAwbTELMAkGA1UEBhMCQVUxDDAKBgNVBAgTA05TVzEPMA0GA1UEBxMGU3lkbmV5MRMwEQYDVQQKEwpDYW52YSBQcm9kMRAwDgYDVQQLEwdTaWduaW5nMRgwFgYDVQQDEw9TaWduaW5nIENBIFByb2QwHhcNMjUxMjE4MDU0MDQ2WhcNMjYwMTE3MDU0MTE2WjAiMSAwHgYDVQQDExdTaWduaW5nIEludGVybWVkaWF0ZSBDQTCCAiIwDQYJKoZIhvcNAQEBBQADggIPADCCAgoCggIBAL0OmsgJVFO32nhPSZvFRCTyzLkNiZlo2+HtiNY0v6Gs9t4Y64ECpQkAqIBmlwe5GoHNkmhM1W24Vyj+6offmDuNIrUXBGAztQipqSi+5Z9trpzBNeBol65+BggyLjeutdwKeaj4hoUanMtPvcKxvhN9aBQlBHFXMPCTryeAMqzaa59BXTFy3y5uh9YR7Z63jL5FDS2eREYh51Dg6nrXSPysgYJ6YwVwD9DvVHy1g37G+/uTfVX6GYjZSsNZFRP6hGC7O0XWSyRExYXWpaz1MnbsLMPEI62hzCKMXD0UBL6C7SFj1W7OtfWQlwhuXxIlSblxtmNp8+5CPSK8duOt31+mYKQQWg5s/P2Qk7lOeIFe+i++GNWmoUnXmDMx9VLP30tpc7evebGSzEHeysR6BChfG784ifmXbx3vk8Ibh5f97ETve00K/jmgdC9JuGPhzrkpMATfPOQ0K4eSKeSZD88BzJPRyVMSxN9fzza4wRvv8BrAL/BylJFuK94kRYOtKj1ANOG3+V5QG5ODf/umYZMs+PQGbrXajJnqz9j7A5OWz3iL9Nht7bvn0VKNz+7Yy4PVLZi4yEdFcWv5LbiecBXsi5hHHfsLhLJoEKvjJdK6aFLWBJPQO5MkgwDffNRESm8BsJdUwKAR+omSyFS5nidSDSpFMEUlvQ+LopIRZxazAgMBAAGjggHFMIIBwTAOBgNVHQ8BAf8EBAMCAQYwEgYDVR0TAQH/BAgwBgEB/wIBADAdBgNVHQ4EFgQUlSthd8PVntY6xjUCSoDP6UGZVa0wHwYDVR0jBBgwFoAUfBltPaAhvHhI1GB/2kTSKR3t7HowgdcGCCsGAQUFBwEBBIHKMIHHMEwGCCsGAQUFBzABhkBodHRwczovL3BraS5jYW52YS1pbnRlcm5hbC5jb20vdjEvcGtpL2NhbnZhLXByb2QvbDEvc2lnbmluZy9vY3NwMHcGCCsGAQUFBzAChmtodHRwczovL3BraS5jYW52YS1pbnRlcm5hbC5jb20vdjEvcGtpL2NhbnZhLXByb2QvbDEvc2lnbmluZy9pc3N1ZXIvYzdiMDgwNGItNDdkZS0wMmExLTViZjctNGJlYWM3ZTc3N2Y2L2RlcjCBgAYDVR0fBHkwdzB1oHOgcYZvaHR0cHM6Ly9wa2kuY2FudmEtaW50ZXJuYWwuY29tL3YxL3BraS9jYW52YS1wcm9kL2wxL3NpZ25pbmcvaXNzdWVyL2M3YjA4MDRiLTQ3ZGUtMDJhMS01YmY3LTRiZWFjN2U3NzdmNi9jcmwvZGVyMA0GCSqGSIb3DQEBCwUAA4ICAQADkn4FPn9XvEkxgucrJsEBUeL+kDBXV0itJlYA6AHwQtQnMd0Y9T4yAd0URxtRWswXuU7DABy1y5v3GNKxqT35KqVwszsDW5IWb6acodRocy+mQj9vIvDfVMj/T4axlBwjgGNWk28XCMKCPMno2lkETCCN/n/Np4INwwsIwzgtgNXfIYGmIKTjpLsmLnJAhuMZVysPL0/2uGiiI889sD/OO8lV76VtgngtcZNakr+GsAe3XhJVHhwVz5f3iA7rKuZkCf2dU/4xVEwHDJp0zGFyE2HuhK42GliAKMUzywbOHYCilCLAOtTU+P+SHiDj8LvOvt+aHfOqGW5BECQwC5S+RUj4pfpThdLOpx3rEw5PaVVZJu8Q7rnwWdt6ULpSXq58FoscjqllG0igHkz+2qAGj1u2/WGOlMxt12ryWBWTPF5yhXNbxqDwkEbtPKNmzIvhnNaxLoCl/Owur2pPGH+U9Jum1OOhdDWfD20rer5PimiIjJMgfyr0td98G5lFtdiwB/jE1IalPSvVf8X3XFb3luJD6ju/6ypzRZyLTvixLkgw747GKLlwQSzC83OEpyePVSb7/Bl9ogNSgz44bZI6nTfprgNf7H39ovjp2ZSWXnVCHoXPYd/bQFoyePVu+XvqZNTqllpezueqkn/ypb1uU80lGf06FMeXIkQyGHBk1lkGSjCCBkYwggQuoAMCAQICEQDKcF3XUyrU5dFDm5TsRXIRMA0GCSqGSIb3DQEBDQUAMIGBMQswCQYDVQQGEwJBVTETMBEGA1UECgwKQ2FudmEgUHJvZDEXMBUGA1UECwwOQ2xvdWQgUGxhdGZvcm0xDDAKBgNVBAgMA05TVzElMCMGA1UEAwwcQ2FudmEgUHJvZCBSb290IENBIEdsb2JhbCBHMjEPMA0GA1UEBwwGU3lkbmV5MB4XDTI1MTExNjAzMzE0NloXDTI2MDUxNTAzMzE0NlowbTELMAkGA1UEBhMCQVUxDDAKBgNVBAgTA05TVzEPMA0GA1UEBxMGU3lkbmV5MRMwEQYDVQQKEwpDYW52YSBQcm9kMRAwDgYDVQQLEwdTaWduaW5nMRgwFgYDVQQDEw9TaWduaW5nIENBIFByb2QwggIiMA0GCSqGSIb3DQEBAQUAA4ICDwAwggIKAoICAQDInUy1u0OAH58xDAWK/z8JFw/MJugaRVdINIPUGlAvHCqGdm4TW6l84/XabQk1x68iWoYnsM1Fx1hsI+Po9fYC9VPHYq1D+t0XQMPRRDmwuTbmxOkTMb1vuqARxDX7oYW4TlvCamHZzaShmsemqHOhkNwIgzg3MmR5YlAqFb2/Lexe34Eqzm//BMDvTnoaUbFy1qiITfHQWD5WPYe9wNXA3DSAS3weCY0MnPLF84AT+94BIwqDVJ/e4OrYwAedF7g8Gjb7+KgnCMKjhoAHQ9dm+CzU708TdwDc3GetP/u5zMdTMJ8XQMmjAIDx9qjYkBWWlJ/Tj7fplsbph9RJ4Ua2Do27hQw1JeitkwBSqye1vCOz+rp+Cav2vqwRChcZzn/J2VmEE7ntu00/2z5L2401sKIR/HTxnCuFGa9hb3ko7k1Cjv3em2Ll0TQJ+S7nlp7Y3kvV/NFU8DaKeGH+famHlrYsrnfxwr37rsAEwjbg1hOT2+qTxgm6WNDj1YpS5ZhPtZ2EymUt8QXlbFpzBLOffjtRG79qUbmzNjNYMsOvf39zWEfPUBEa7iDfrmCRFqlBni9GKwkAMl8kVERSRv+/jrDBGXBVT5n7hvMU1vQXacl1v+SHQylWCj1EiMHHsggVCrXXG3r4HK47CBL4ICkx3D9WekfkfSRgJ6ne650GeQIDAQABo4HLMIHIMBIGA1UdEwEB/wQIMAYBAf8CAQEwHwYDVR0jBBgwFoAU6UnqmN2caVR9jX+PoWzIxynkrXMwHQYDVR0OBBYEFHwZbT2gIbx4SNRgf9pE0ikd7ex6MA4GA1UdDwEB/wQEAwIBhjBiBgNVHR8EWzBZMFegVaBThlFodHRwOi8vZDF1YWRuMHBqc2loOG0uY2xvdWRmcm9udC5uZXQvY3JsLzBhMGFhNDUyLTlmMjctNDg2My1hZWRhLWVkOTc2ZjIwZDhiYi5jcmwwDQYJKoZIhvcNAQENBQADggIBADivBXttv2jgMYxq3McpbZCBqk+IT1s2NGOVYO+Jc5HHpg3WWy3MQCYT7fNshPgf4O219LUEjOEta9E0J16yVUIkzqedXoaEsAF/YwbrUSFSDgTTQhQiMGXgxEa9+RMxvC0cIRbK7/l1GoCKzBFN753fmaTte/Xrb5Ge8vVkVl/HEysGdnPWhMJDBqa4gOipzi0I9lNyfi4T3GkavwcDuOMpylUSs7FdZncAEm7y/ESjvkLD7hvWmvYGpdsMXp+Z0fQ6MRpUt6brp/EWD0dURJ2EihCx5mA17RXY+5XLM/oOcRpzg7wu+FetkrVv37HPyx9c8lt3Wy2QQ92o7mNJDXmGWWFWtmAu9zJ4LMs01RwGsT60QDIyHbQE7XVUugQj2igqnu7xwc91boYyq4QEY1HJoMlBn/blqzFJJbDdc1nLTFgM9Z6RPUkQ3TX78VP6lJI2shWr4cvl11+lZjvyAz7XMlbdCWDeairy2BtFk0ENfwZZ5RfGNgKwdIXWI1MQA5LJvUe1cjSTF3EAA7fFKdVctKRHR/5mQzKKtqClXvwqH2xwBEyw+593iYexRadAda1504fg9QQfRfH1p5Dk2llh1ns6BP/uhNskR+Kj/z2tKMpXdUYXk2aABtSHoynEwaEB+nyrnnfvhQPhER1ghv2pZWXUpblMJ8uWPUeWLVQsoWNwYWRZFoIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPZZAgBeeGaPwQJNyjbC4Ba385A92WAjYmNHKwS1LNVMG0W8x5pKj8JYPD9qR05oASBLNe6R+BjiDkUIbGQ6+4z5XWuO8rAkkwcPedk95LcvI0/3IRMKjvxcOXPFwU5T0BHYJMdckDCaMH+mMW0euSlRzzfkvCEm1H1FMWUVtiTYhpCO8V/y7fPRV682/scC0l1/kh/AWlAEPEq+LeOMUO0yd9hSeDgbTGszBFqy/sb78v4Xa4Do9jBhfnAiNFuhEXCnCZNyPKF/UFwSdhnZSRJC+zG71/Zd1pf9uEZH9DHFYM2WIxHTVflVKqGJ+Pp9e1d4HOAsq/BS71MVAW48ty0325d9ZuWgNGVrkPhE+5t9MpM5aK0EIZWXuwWPDoi0g/kH1DBzRSuCCvE8lDa9jNucOhtK8M2t2upR0yIyasC9Bx5sMghM34JGKOHPTVerL5HRAguPczvx1cTZrkTFrzYTBF8HB7gLjZztufW0+ntz4rEuDt/CoqYcXRoOFActF0TMPqOL4vRkTJCxDogKToEGl8OV0gxG0uiG+l1U0qdBCbplDSfxTqmqWf1KYiL+DGyDBKQ6kZ2PiXnvGQOISpDUAH3CgTBQBvRUptR+wkW+upwikF6jZxUp4kJPlMPaXghyqwx0HXlPoVtLDnCJ4HDxtPPYRAScwrrw2BSNEb+tEgd3YFtriA4AAAAJcEhZcwAADsQAAA7EAZUrDhsAAAXKaVRYdFhNTDpjb20uYWRvYmUueG1wAAAAAAA8P3hwYWNrZXQgYmVnaW49J++7vycgaWQ9J1c1TTBNcENlaGlIenJlU3pOVGN6a2M5ZCc/Pgo8eDp4bXBtZXRhIHhtbG5zOng9J2Fkb2JlOm5zOm1ldGEvJz4KPHJkZjpSREYgeG1sbnM6cmRmPSdodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjJz4KCiA8cmRmOkRlc2NyaXB0aW9uIHJkZjphYm91dD0nJwogIHhtbG5zOkF0dHJpYj0naHR0cDovL25zLmF0dHJpYnV0aW9uLmNvbS9hZHMvMS4wLyc+CiAgPEF0dHJpYjpBZHM+CiAgIDxyZGY6U2VxPgogICAgPHJkZjpsaSByZGY6cGFyc2VUeXBlPSdSZXNvdXJjZSc+CiAgICAgPEF0dHJpYjpDcmVhdGVkPjIwMjYtMDEtMDI8L0F0dHJpYjpDcmVhdGVkPgogICAgIDxBdHRyaWI6RXh0SWQ+MjJjMTBlNzgtOTJmNC00NWY4LThhMWEtMWFlODhmZGFjNGY1PC9BdHRyaWI6RXh0SWQ+CiAgICAgPEF0dHJpYjpGYklkPjUyNTI2NTkxNDE3OTU4MDwvQXR0cmliOkZiSWQ+CiAgICAgPEF0dHJpYjpUb3VjaFR5cGU+MjwvQXR0cmliOlRvdWNoVHlwZT4KICAgIDwvcmRmOmxpPgogICA8L3JkZjpTZXE+CiAgPC9BdHRyaWI6QWRzPgogPC9yZGY6RGVzY3JpcHRpb24+CgogPHJkZjpEZXNjcmlwdGlvbiByZGY6YWJvdXQ9JycKICB4bWxuczpDb250YWluc0FpR2VuZXJhdGVkQ29udGVudD0naHR0cHM6Ly9jYW52YS5jb20vZXhwb3J0Jz4KICA8Q29udGFpbnNBaUdlbmVyYXRlZENvbnRlbnQ6Q29udGFpbnNBaUdlbmVyYXRlZENvbnRlbnQ+WWVzPC9Db250YWluc0FpR2VuZXJhdGVkQ29udGVudDpDb250YWluc0FpR2VuZXJhdGVkQ29udGVudD4KIDwvcmRmOkRlc2NyaXB0aW9uPgoKIDxyZGY6RGVzY3JpcHRpb24gcmRmOmFib3V0PScnCiAgeG1sbnM6ZGM9J2h0dHA6Ly9wdXJsLm9yZy9kYy9lbGVtZW50cy8xLjEvJz4KICA8ZGM6dGl0bGU+CiAgIDxyZGY6QWx0PgogICAgPHJkZjpsaSB4bWw6bGFuZz0neC1kZWZhdWx0Jz5GaW5kLiBGaXguIFNlY3VyZSAtIDE8L3JkZjpsaT4KICAgPC9yZGY6QWx0PgogIDwvZGM6dGl0bGU+CiA8L3JkZjpEZXNjcmlwdGlvbj4KCiA8cmRmOkRlc2NyaXB0aW9uIHJkZjphYm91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	{residential,commercial,industry}	\N	\N	t	29ABCDE1234F1Z5
\.


--
-- Data for Name: push_subscriptions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.push_subscriptions (id, user_id, endpoint, p256dh, auth, created_at) FROM stdin;
\.


--
-- Data for Name: quotation_items; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.quotation_items (id, quotation_id, description, quantity, unit, unit_price, amount, sort_order) FROM stdin;
1	1	Camera	4	nos	1500	6000.00	0
2	1	NVR	1	nos	3500	3500.00	1
3	1	Installation	1	nos	3000	3000.00	2
\.


--
-- Data for Name: quotations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.quotations (id, provider_id, lead_id, quotation_number, customer_type, customer_name, customer_phone, customer_email, customer_address, project_description, status, subtotal, tax_rate, tax_amount, discount_amount, total_amount, valid_until, notes, terms_and_conditions, sent_at, approved_at, rejected_at, created_at, updated_at) FROM stdin;
1	2	\N	QT260020001	external	Karthick	7358337470	karthickdac@hotmail.com	No 44, Veerapandi Amman Kovil Street, Dindigul 624001	House	sent	12500.00	18.00	2250.00	0.00	14750.00	2026-01-26 00:00:00	\N	1. Validity: This quotation is valid for 15 days from the date of issue.\n2. Payment: 50% advance, 50% on completion.\n3. Warranty: 1 year manufacturer warranty on all equipment.\n4. Installation: Professional installation included.	2026-01-12 07:38:24.811	\N	\N	2026-01-12 07:38:17.328829	2026-01-12 07:38:24.811
\.


--
-- Data for Name: services; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.services (id, provider_id, name, description, price, category) FROM stdin;
1	1	Basic CCTV Installation	Installation of up to 4 cameras	2000	Installation
2	1	Camera Maintenance	Cleaning and checking of existing cameras	500	Maintenance
\.


--
-- Data for Name: sessions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.sessions (sid, sess, expire) FROM stdin;
w-aCY2zXEy8_w_3ak_6lZmL444Tn9aeQ	{"cookie": {"path": "/", "secure": false, "expires": "2026-02-21T12:11:21.878Z", "httpOnly": true, "originalMaxAge": 2592000000}, "passport": {"user": {"claims": {"sub": "40226fb8-6057-441d-800a-1d05ec0fd064"}}}}	2026-02-21 12:11:35
2jBDQEsmlY_93KINbGZ9eUtqD3GoxBbh	{"cookie": {"path": "/", "secure": false, "expires": "2026-02-20T16:40:58.897Z", "httpOnly": true, "originalMaxAge": 2592000000}, "passport": {"user": {"claims": {"sub": "39266a6e-f373-4766-adfc-48f4cd3295ec"}}}}	2026-02-21 11:44:15
rQaD3rwmx_vGVUKfrGbTR_QX8_i-qwh2	{"cookie": {"path": "/", "secure": false, "expires": "2026-01-28T04:30:35.743Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "39266a6e-f373-4766-adfc-48f4cd3295ec"}}}}	2026-01-28 16:38:59
\.


--
-- Data for Name: subscription_plans; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.subscription_plans (id, name, description, price_inr, billing_period, duration_days, lead_limit, message_access, is_active, created_at) FROM stdin;
2	Silver	For three months 	10700	quarterly	90	10	t	t	2026-01-04 18:15:33.009634
3	Gold	For three months 	5700	quarterly	90	30	t	t	2026-01-04 18:16:24.866016
1	Starter	Free for first month 	3000	yearly	365	5	t	t	2026-01-04 18:14:47.787191
\.


--
-- Data for Name: system_settings; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.system_settings (id, category, setting_key, setting_value, setting_label, setting_description, is_encrypted, is_active, updated_by, created_at, updated_at) FROM stdin;
1	whatsapp	api_url	https://wa.mtechlivedemo.com/api/send	WhatsApp API URL	The URL endpoint for WhatsApp API	f	t	\N	2026-01-21 12:25:18.426345	2026-01-21 12:25:18.426345
2	whatsapp	instance_id	691C948388F6B	Instance ID	WhatsApp Business API Instance ID	f	t	\N	2026-01-21 12:25:18.426345	2026-01-21 12:25:18.426345
4	whatsapp	enabled	true	Enable WhatsApp	Enable/disable WhatsApp messaging	f	t	\N	2026-01-21 12:25:18.426345	2026-01-21 12:25:18.426345
11	otp	expiry_minutes	10	OTP Expiry (minutes)	How long an OTP remains valid	f	t	\N	2026-01-21 12:25:18.426345	2026-01-21 12:25:18.426345
12	otp	admin_fixed_otp	123456	Admin Fixed OTP	Fixed OTP for admin users (for testing)	f	t	\N	2026-01-21 12:25:18.426345	2026-01-21 12:25:18.426345
13	smtp	host		SMTP Host	SMTP server hostname (e.g., smtp.gmail.com)	f	t	\N	2026-01-21 12:36:05.068697	2026-01-21 12:36:05.068697
14	smtp	port	587	SMTP Port	SMTP port (587 for TLS, 465 for SSL)	f	t	\N	2026-01-21 12:36:05.068697	2026-01-21 12:36:05.068697
15	smtp	user		SMTP Username	Email address for SMTP authentication	f	t	\N	2026-01-21 12:36:05.068697	2026-01-21 12:36:05.068697
16	smtp	password		SMTP Password	Password for SMTP authentication	t	t	\N	2026-01-21 12:36:05.068697	2026-01-21 12:36:05.068697
17	smtp	from_email		From Email	Sender email address	f	t	\N	2026-01-21 12:36:05.068697	2026-01-21 12:36:05.068697
18	smtp	from_name	Kyro 360	From Name	Sender display name	f	t	\N	2026-01-21 12:36:05.068697	2026-01-21 12:36:05.068697
19	smtp	secure	true	Use TLS/SSL	Enable secure connection (true/false)	f	t	\N	2026-01-21 12:36:05.068697	2026-01-21 12:36:05.068697
20	smtp	enabled	false	Enable SMTP	Enable/disable SMTP email sending	f	t	\N	2026-01-21 12:36:05.068697	2026-01-21 12:36:05.068697
21	imap	host		IMAP Host	IMAP server hostname (e.g., imap.hostinger.com)	f	t	\N	2026-01-21 12:36:05.068697	2026-01-21 12:36:05.068697
22	imap	port	993	IMAP Port	IMAP port (993 for SSL)	f	t	\N	2026-01-21 12:36:05.068697	2026-01-21 12:36:05.068697
23	imap	user		IMAP Username	Email address to monitor	f	t	\N	2026-01-21 12:36:05.068697	2026-01-21 12:36:05.068697
24	imap	password		IMAP Password	Password for IMAP authentication	t	t	\N	2026-01-21 12:36:05.068697	2026-01-21 12:36:05.068697
25	imap	tls	true	Use TLS	Enable TLS connection (true/false)	f	t	\N	2026-01-21 12:36:05.068697	2026-01-21 12:36:05.068697
26	imap	enabled	false	Enable IMAP	Enable/disable IMAP email ingestion	f	t	\N	2026-01-21 12:36:05.068697	2026-01-21 12:36:05.068697
3	whatsapp	access_token	691c9337d1fec	Access Token	WhatsApp API Access Token	t	t	40226fb8-6057-441d-800a-1d05ec0fd064	2026-01-21 12:25:18.426345	2026-01-21 12:55:24.871
27	sms	route	2	Route	SMS Route (usually 2 for transactional, 4 for promotional)	f	t	\N	2026-01-22 11:49:27.480898	2026-01-22 11:49:27.480898
5	sms	api_url	https://site.ping4sms.com/api/smsapi	API URL	Ping4SMS API endpoint (https://site.ping4sms.com/api/smsapi)	f	t	\N	2026-01-21 12:25:18.426345	2026-01-21 12:25:18.426345
9	sms	enabled	true	Enable SMS	Enable/disable SMS messaging	f	t	40226fb8-6057-441d-800a-1d05ec0fd064	2026-01-21 12:25:18.426345	2026-01-22 11:53:16.677
6	sms	api_key	1b3664b4c904b21047883702ff1d6901	API Key	Your Ping4SMS account key	t	t	40226fb8-6057-441d-800a-1d05ec0fd064	2026-01-21 12:25:18.426345	2026-01-22 11:54:18.479
10	otp	channel	sms	OTP Channel	Primary channel for OTP delivery (whatsapp/sms/both)	f	t	40226fb8-6057-441d-800a-1d05ec0fd064	2026-01-21 12:25:18.426345	2026-01-22 11:56:02.471
7	sms	sender_id	PINGSM	Sender ID	Your registered sender ID (6 characters)	f	t	\N	2026-01-21 12:25:18.426345	2026-01-21 12:25:18.426345
8	sms	template_id	101	DLT Template ID	Your DLT registered template ID for OTP messages	f	t	40226fb8-6057-441d-800a-1d05ec0fd064	2026-01-21 12:25:18.426345	2026-01-22 11:55:48.393
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (id, email, first_name, last_name, username, role, profile_image_url, created_at, updated_at, phone_number, otp, otp_expires_at, full_name, dob, address, district, city, pin_code, is_registered, referred_by_provider_id) FROM stdin;
126217f7-a7c6-4919-b72b-ab572ad60bdd	john@example.com	\N	\N	provider1	provider	\N	2026-01-01 18:54:53.501287	2026-01-01 18:54:53.501287	\N	\N	\N	\N	\N	\N	\N	\N	\N	false	\N
42c0c4c6-f1dd-4ea2-9dcb-717f2a3f6a17	alice@example.com	\N	\N	customer1	customer	\N	2026-01-01 18:54:53.513955	2026-01-01 18:54:53.513955	\N	\N	\N	\N	\N	\N	\N	\N	\N	false	\N
50363907	2x6vygnmqj@privaterelay.appleid.com	\N	\N	\N	customer	\N	2026-01-01 19:01:29.703212	2026-01-01 19:02:24.75	\N	\N	\N	\N	\N	\N	\N	\N	\N	false	\N
7239b0e4-4e0b-442a-9edc-34c57dce2df6	\N	\N	\N	user_1234567890	customer	\N	2026-01-02 06:59:22.679498	2026-01-02 06:59:22.679498	1234567890	123456	2026-01-02 07:09:22.683	\N	\N	\N	\N	\N	\N	false	\N
f880c403-ab17-4ceb-9af2-d34d1ba5bd35	\N	\N	\N	user_9876543210	customer	\N	2026-01-02 07:04:52.503224	2026-01-02 07:04:52.503224	9876543210	123456	2026-01-02 07:14:52.507	\N	\N	\N	\N	\N	\N	false	\N
e0935715-09d4-4c77-beb4-92e719b10235	\N	\N	\N	user_9488029021	customer	\N	2026-01-02 12:22:59.483607	2026-01-02 12:22:59.483607	9488029021	\N	\N	\N	\N	\N	\N	\N	\N	false	\N
6e1f2ae9-b819-4eeb-8b15-1c98197cc2f1	arsath@mail.org	\N	\N	user_9585853285	customer	\N	2026-01-02 17:28:45.415332	2026-01-02 17:28:45.415332	9585853285	\N	\N	Arsath	2026-01-23	NGO colony	Dindigul	Dindigul	624001	true	\N
98c05258-7a35-444b-b7ea-904485997798	kathir@test.com	\N	\N	user_7010923391	provider	\N	2026-01-02 09:09:37.014313	2026-01-02 09:09:37.014313	7010923391	\N	\N	kathir	1993-05-20		Dindigul	Dindigul	624001	true	\N
39266a6e-f373-4766-adfc-48f4cd3295ec	karthickdac@hotmail.com	\N	\N	user_7358337470	customer	\N	2026-01-02 07:01:49.692757	2026-01-02 07:01:49.692757	7358337470	443274	2026-01-22 12:09:27.436	Karthick	1993-05-20	no44 dgl	Dindigul	Dindigul	624001	true	\N
a59f32de-f1d4-4563-bff0-495585b9a24d	raja@sembu.com	\N	\N	user_9751733196	customer	\N	2026-01-11 18:55:46.327876	2026-01-11 18:55:46.327876	9751733196	\N	\N	Raja	1998-01-01	temple	Dindigul	Dindigul	624001	true	2
40226fb8-6057-441d-800a-1d05ec0fd064	admin@example.com	\N	\N	admin	admin	\N	2026-01-01 18:54:53.473196	2026-01-01 18:54:53.473196	9999999999	\N	\N	Admin User	\N	\N	\N	\N	\N	true	\N
\.


--
-- Data for Name: wallet_transactions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.wallet_transactions (id, wallet_id, bill_id, payout_request_id, type, amount, description, balance_after, created_at) FROM stdin;
1	1	1	\N	debit	450	Service charges for Lead #2 (Cash collection)	-450	2026-01-12 13:48:16.097067
\.


--
-- Data for Name: wallets; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.wallets (id, provider_id, balance, pending_balance, total_earnings, total_withdrawn, created_at, updated_at) FROM stdin;
1	2	-450	0	0	0	2026-01-12 13:26:22.537331	2026-01-12 13:48:16.044
\.


--
-- Name: admin_roles_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.admin_roles_id_seq', 4, true);


--
-- Name: admin_user_roles_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.admin_user_roles_id_seq', 1, true);


--
-- Name: billing_settings_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.billing_settings_id_seq', 2, true);


--
-- Name: bills_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.bills_id_seq', 1, true);


--
-- Name: cart_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.cart_items_id_seq', 6, true);


--
-- Name: conversations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.conversations_id_seq', 1, true);


--
-- Name: dvrs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.dvrs_id_seq', 1, true);


--
-- Name: labourers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.labourers_id_seq', 1, true);


--
-- Name: lead_activities_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.lead_activities_id_seq', 13, true);


--
-- Name: leads_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.leads_id_seq', 3, true);


--
-- Name: messages_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.messages_id_seq', 35, true);


--
-- Name: notifications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.notifications_id_seq', 504, true);


--
-- Name: nvr_issues_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.nvr_issues_id_seq', 258, true);


--
-- Name: order_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.order_items_id_seq', 6, true);


--
-- Name: orders_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.orders_id_seq', 3, true);


--
-- Name: partner_subscriptions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.partner_subscriptions_id_seq', 2, true);


--
-- Name: payout_requests_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.payout_requests_id_seq', 1, false);


--
-- Name: product_brands_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.product_brands_id_seq', 1, false);


--
-- Name: product_categories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.product_categories_id_seq', 1, false);


--
-- Name: products_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.products_id_seq', 15, true);


--
-- Name: provider_reviews_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.provider_reviews_id_seq', 1, false);


--
-- Name: providers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.providers_id_seq', 2, true);


--
-- Name: push_subscriptions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.push_subscriptions_id_seq', 1, false);


--
-- Name: quotation_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.quotation_items_id_seq', 3, true);


--
-- Name: quotations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.quotations_id_seq', 1, true);


--
-- Name: services_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.services_id_seq', 2, true);


--
-- Name: subscription_plans_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.subscription_plans_id_seq', 3, true);


--
-- Name: system_settings_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.system_settings_id_seq', 27, true);


--
-- Name: wallet_transactions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.wallet_transactions_id_seq', 1, true);


--
-- Name: wallets_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.wallets_id_seq', 1, true);


--
-- Name: admin_roles admin_roles_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admin_roles
    ADD CONSTRAINT admin_roles_name_key UNIQUE (name);


--
-- Name: admin_roles admin_roles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admin_roles
    ADD CONSTRAINT admin_roles_pkey PRIMARY KEY (id);


--
-- Name: admin_user_roles admin_user_roles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admin_user_roles
    ADD CONSTRAINT admin_user_roles_pkey PRIMARY KEY (id);


--
-- Name: billing_settings billing_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.billing_settings
    ADD CONSTRAINT billing_settings_pkey PRIMARY KEY (id);


--
-- Name: billing_settings billing_settings_setting_key_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.billing_settings
    ADD CONSTRAINT billing_settings_setting_key_key UNIQUE (setting_key);


--
-- Name: bills bills_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bills
    ADD CONSTRAINT bills_pkey PRIMARY KEY (id);


--
-- Name: cart_items cart_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cart_items
    ADD CONSTRAINT cart_items_pkey PRIMARY KEY (id);


--
-- Name: conversations conversations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.conversations
    ADD CONSTRAINT conversations_pkey PRIMARY KEY (id);


--
-- Name: nvrs dvrs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nvrs
    ADD CONSTRAINT dvrs_pkey PRIMARY KEY (id);


--
-- Name: nvrs dvrs_serial_number_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nvrs
    ADD CONSTRAINT dvrs_serial_number_key UNIQUE (serial_number);


--
-- Name: labourers labourers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.labourers
    ADD CONSTRAINT labourers_pkey PRIMARY KEY (id);


--
-- Name: lead_activities lead_activities_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lead_activities
    ADD CONSTRAINT lead_activities_pkey PRIMARY KEY (id);


--
-- Name: leads leads_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.leads
    ADD CONSTRAINT leads_pkey PRIMARY KEY (id);


--
-- Name: messages messages_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.messages
    ADD CONSTRAINT messages_pkey PRIMARY KEY (id);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- Name: nvr_issues nvr_issues_external_message_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nvr_issues
    ADD CONSTRAINT nvr_issues_external_message_id_key UNIQUE (external_message_id);


--
-- Name: nvr_issues nvr_issues_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nvr_issues
    ADD CONSTRAINT nvr_issues_pkey PRIMARY KEY (id);


--
-- Name: order_items order_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_pkey PRIMARY KEY (id);


--
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (id);


--
-- Name: partner_subscriptions partner_subscriptions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.partner_subscriptions
    ADD CONSTRAINT partner_subscriptions_pkey PRIMARY KEY (id);


--
-- Name: payout_requests payout_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payout_requests
    ADD CONSTRAINT payout_requests_pkey PRIMARY KEY (id);


--
-- Name: product_brands product_brands_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product_brands
    ADD CONSTRAINT product_brands_name_key UNIQUE (name);


--
-- Name: product_brands product_brands_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product_brands
    ADD CONSTRAINT product_brands_pkey PRIMARY KEY (id);


--
-- Name: product_categories product_categories_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product_categories
    ADD CONSTRAINT product_categories_name_key UNIQUE (name);


--
-- Name: product_categories product_categories_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product_categories
    ADD CONSTRAINT product_categories_pkey PRIMARY KEY (id);


--
-- Name: products products_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_pkey PRIMARY KEY (id);


--
-- Name: provider_reviews provider_reviews_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.provider_reviews
    ADD CONSTRAINT provider_reviews_pkey PRIMARY KEY (id);


--
-- Name: providers providers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.providers
    ADD CONSTRAINT providers_pkey PRIMARY KEY (id);


--
-- Name: push_subscriptions push_subscriptions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.push_subscriptions
    ADD CONSTRAINT push_subscriptions_pkey PRIMARY KEY (id);


--
-- Name: quotation_items quotation_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quotation_items
    ADD CONSTRAINT quotation_items_pkey PRIMARY KEY (id);


--
-- Name: quotations quotations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quotations
    ADD CONSTRAINT quotations_pkey PRIMARY KEY (id);


--
-- Name: quotations quotations_quotation_number_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quotations
    ADD CONSTRAINT quotations_quotation_number_unique UNIQUE (quotation_number);


--
-- Name: services services_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.services
    ADD CONSTRAINT services_pkey PRIMARY KEY (id);


--
-- Name: sessions sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT sessions_pkey PRIMARY KEY (sid);


--
-- Name: subscription_plans subscription_plans_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.subscription_plans
    ADD CONSTRAINT subscription_plans_pkey PRIMARY KEY (id);


--
-- Name: system_settings system_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.system_settings
    ADD CONSTRAINT system_settings_pkey PRIMARY KEY (id);


--
-- Name: users users_email_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_unique UNIQUE (email);


--
-- Name: users users_phone_number_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_phone_number_key UNIQUE (phone_number);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: wallet_transactions wallet_transactions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wallet_transactions
    ADD CONSTRAINT wallet_transactions_pkey PRIMARY KEY (id);


--
-- Name: wallets wallets_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wallets
    ADD CONSTRAINT wallets_pkey PRIMARY KEY (id);


--
-- Name: wallets wallets_provider_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wallets
    ADD CONSTRAINT wallets_provider_id_key UNIQUE (provider_id);


--
-- Name: IDX_session_expire; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_session_expire" ON public.sessions USING btree (expire);


--
-- Name: admin_user_roles admin_user_roles_admin_role_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admin_user_roles
    ADD CONSTRAINT admin_user_roles_admin_role_id_fkey FOREIGN KEY (admin_role_id) REFERENCES public.admin_roles(id);


--
-- Name: admin_user_roles admin_user_roles_assigned_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admin_user_roles
    ADD CONSTRAINT admin_user_roles_assigned_by_fkey FOREIGN KEY (assigned_by) REFERENCES public.users(id);


--
-- Name: admin_user_roles admin_user_roles_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admin_user_roles
    ADD CONSTRAINT admin_user_roles_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: billing_settings billing_settings_updated_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.billing_settings
    ADD CONSTRAINT billing_settings_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES public.users(id);


--
-- Name: bills bills_approved_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bills
    ADD CONSTRAINT bills_approved_by_fkey FOREIGN KEY (approved_by) REFERENCES public.users(id);


--
-- Name: bills bills_customer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bills
    ADD CONSTRAINT bills_customer_id_fkey FOREIGN KEY (customer_id) REFERENCES public.users(id);


--
-- Name: bills bills_lead_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bills
    ADD CONSTRAINT bills_lead_id_fkey FOREIGN KEY (lead_id) REFERENCES public.leads(id);


--
-- Name: bills bills_provider_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bills
    ADD CONSTRAINT bills_provider_id_fkey FOREIGN KEY (provider_id) REFERENCES public.providers(id);


--
-- Name: cart_items cart_items_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cart_items
    ADD CONSTRAINT cart_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id);


--
-- Name: cart_items cart_items_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cart_items
    ADD CONSTRAINT cart_items_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: conversations conversations_customer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.conversations
    ADD CONSTRAINT conversations_customer_id_fkey FOREIGN KEY (customer_id) REFERENCES public.users(id);


--
-- Name: conversations conversations_provider_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.conversations
    ADD CONSTRAINT conversations_provider_id_fkey FOREIGN KEY (provider_id) REFERENCES public.providers(id);


--
-- Name: nvrs dvrs_customer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nvrs
    ADD CONSTRAINT dvrs_customer_id_fkey FOREIGN KEY (customer_id) REFERENCES public.users(id);


--
-- Name: nvrs dvrs_provider_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nvrs
    ADD CONSTRAINT dvrs_provider_id_fkey FOREIGN KEY (provider_id) REFERENCES public.providers(id);


--
-- Name: labourers labourers_provider_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.labourers
    ADD CONSTRAINT labourers_provider_id_fkey FOREIGN KEY (provider_id) REFERENCES public.providers(id);


--
-- Name: labourers labourers_reviewed_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.labourers
    ADD CONSTRAINT labourers_reviewed_by_fkey FOREIGN KEY (reviewed_by) REFERENCES public.users(id);


--
-- Name: lead_activities lead_activities_lead_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lead_activities
    ADD CONSTRAINT lead_activities_lead_id_fkey FOREIGN KEY (lead_id) REFERENCES public.leads(id);


--
-- Name: lead_activities lead_activities_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lead_activities
    ADD CONSTRAINT lead_activities_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: leads leads_customer_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.leads
    ADD CONSTRAINT leads_customer_id_users_id_fk FOREIGN KEY (customer_id) REFERENCES public.users(id);


--
-- Name: leads leads_previous_provider_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.leads
    ADD CONSTRAINT leads_previous_provider_id_fkey FOREIGN KEY (previous_provider_id) REFERENCES public.providers(id);


--
-- Name: leads leads_provider_id_providers_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.leads
    ADD CONSTRAINT leads_provider_id_providers_id_fk FOREIGN KEY (provider_id) REFERENCES public.providers(id);


--
-- Name: messages messages_conversation_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.messages
    ADD CONSTRAINT messages_conversation_id_fkey FOREIGN KEY (conversation_id) REFERENCES public.conversations(id);


--
-- Name: messages messages_sender_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.messages
    ADD CONSTRAINT messages_sender_id_fkey FOREIGN KEY (sender_id) REFERENCES public.users(id);


--
-- Name: notifications notifications_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: nvr_issues nvr_issues_customer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nvr_issues
    ADD CONSTRAINT nvr_issues_customer_id_fkey FOREIGN KEY (customer_id) REFERENCES public.users(id);


--
-- Name: nvr_issues nvr_issues_nvr_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nvr_issues
    ADD CONSTRAINT nvr_issues_nvr_id_fkey FOREIGN KEY (nvr_id) REFERENCES public.nvrs(id);


--
-- Name: nvr_issues nvr_issues_provider_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nvr_issues
    ADD CONSTRAINT nvr_issues_provider_id_fkey FOREIGN KEY (provider_id) REFERENCES public.providers(id);


--
-- Name: order_items order_items_order_id_orders_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_order_id_orders_id_fk FOREIGN KEY (order_id) REFERENCES public.orders(id);


--
-- Name: order_items order_items_product_id_products_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_product_id_products_id_fk FOREIGN KEY (product_id) REFERENCES public.products(id);


--
-- Name: orders orders_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: partner_subscriptions partner_subscriptions_plan_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.partner_subscriptions
    ADD CONSTRAINT partner_subscriptions_plan_id_fkey FOREIGN KEY (plan_id) REFERENCES public.subscription_plans(id);


--
-- Name: partner_subscriptions partner_subscriptions_provider_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.partner_subscriptions
    ADD CONSTRAINT partner_subscriptions_provider_id_fkey FOREIGN KEY (provider_id) REFERENCES public.providers(id);


--
-- Name: payout_requests payout_requests_processed_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payout_requests
    ADD CONSTRAINT payout_requests_processed_by_fkey FOREIGN KEY (processed_by) REFERENCES public.users(id);


--
-- Name: payout_requests payout_requests_provider_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payout_requests
    ADD CONSTRAINT payout_requests_provider_id_fkey FOREIGN KEY (provider_id) REFERENCES public.providers(id);


--
-- Name: payout_requests payout_requests_wallet_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payout_requests
    ADD CONSTRAINT payout_requests_wallet_id_fkey FOREIGN KEY (wallet_id) REFERENCES public.wallets(id);


--
-- Name: provider_reviews provider_reviews_customer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.provider_reviews
    ADD CONSTRAINT provider_reviews_customer_id_fkey FOREIGN KEY (customer_id) REFERENCES public.users(id);


--
-- Name: provider_reviews provider_reviews_provider_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.provider_reviews
    ADD CONSTRAINT provider_reviews_provider_id_fkey FOREIGN KEY (provider_id) REFERENCES public.providers(id);


--
-- Name: providers providers_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.providers
    ADD CONSTRAINT providers_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: push_subscriptions push_subscriptions_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.push_subscriptions
    ADD CONSTRAINT push_subscriptions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: quotation_items quotation_items_quotation_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quotation_items
    ADD CONSTRAINT quotation_items_quotation_id_fkey FOREIGN KEY (quotation_id) REFERENCES public.quotations(id);


--
-- Name: quotations quotations_lead_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quotations
    ADD CONSTRAINT quotations_lead_id_fkey FOREIGN KEY (lead_id) REFERENCES public.leads(id);


--
-- Name: quotations quotations_provider_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quotations
    ADD CONSTRAINT quotations_provider_id_fkey FOREIGN KEY (provider_id) REFERENCES public.providers(id);


--
-- Name: services services_provider_id_providers_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.services
    ADD CONSTRAINT services_provider_id_providers_id_fk FOREIGN KEY (provider_id) REFERENCES public.providers(id);


--
-- Name: system_settings system_settings_updated_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.system_settings
    ADD CONSTRAINT system_settings_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES public.users(id);


--
-- Name: wallet_transactions wallet_transactions_bill_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wallet_transactions
    ADD CONSTRAINT wallet_transactions_bill_id_fkey FOREIGN KEY (bill_id) REFERENCES public.bills(id);


--
-- Name: wallet_transactions wallet_transactions_wallet_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wallet_transactions
    ADD CONSTRAINT wallet_transactions_wallet_id_fkey FOREIGN KEY (wallet_id) REFERENCES public.wallets(id);


--
-- Name: wallets wallets_provider_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wallets
    ADD CONSTRAINT wallets_provider_id_fkey FOREIGN KEY (provider_id) REFERENCES public.providers(id);


--
-- PostgreSQL database dump complete
--

\unrestrict HJpShrYjMdhGbfYWSsaNh8rfVjavAfbJ7Oq9Ec0VNbzTJPEExsJKCHronN6eNA6

