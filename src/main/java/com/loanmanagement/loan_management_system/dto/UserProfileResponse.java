package com.loanmanagement.loan_management_system.dto;

import com.loanmanagement.loan_management_system.entity.Role;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class UserProfileResponse {
    private String fullName;
    private String email;
    private Role role;
}
