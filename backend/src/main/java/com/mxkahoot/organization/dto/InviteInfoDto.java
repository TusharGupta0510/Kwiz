package com.mxkahoot.organization.dto;

/**
 * The shareable invite for an organization: a typed code, a full join link, and a
 * base64 QR image of the link. {@code code}/{@code joinUrl}/{@code qrCode} are null
 * when invites are disabled for the org.
 */
public record InviteInfoDto(
        String code,
        String joinUrl,
        String qrCode
) {}
