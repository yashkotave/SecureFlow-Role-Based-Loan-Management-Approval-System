package com.loanmanagement.loan_management_system.service;


import com.loanmanagement.loan_management_system.dto.LoanApplyRequest;
import com.loanmanagement.loan_management_system.dto.LoanDecisionRequest;
import com.loanmanagement.loan_management_system.dto.LoanResponse;
import com.loanmanagement.loan_management_system.entity.Loan;
import com.loanmanagement.loan_management_system.entity.LoanStatus;
import com.loanmanagement.loan_management_system.entity.User;
import com.loanmanagement.loan_management_system.exception.InvalidLoanStateException;
import com.loanmanagement.loan_management_system.exception.ResourceNotFoundException;
import com.loanmanagement.loan_management_system.exception.UnauthorizedActionException;
import com.loanmanagement.loan_management_system.repository.LoanRepository;
import com.loanmanagement.loan_management_system.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class LoanService {

    private final LoanRepository loanRepository;
    private final UserRepository userRepository;

    public LoanResponse applyForLoan(String userEmail, LoanApplyRequest request) {
        User user = getUserByEmail(userEmail);

        Loan loan = Loan.builder()
                .user(user)
                .amount(request.getAmount())
                .purpose(request.getPurpose())
                .status(LoanStatus.PENDING)
                .build();

        Loan saved = loanRepository.save(loan);
        return toResponse(saved);
    }

    public List<LoanResponse> getMyLoans(String userEmail) {
        User user = getUserByEmail(userEmail);
        return loanRepository.findByUser(user)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public LoanResponse getMyLoanById(String userEmail, Long loanId) {
        User user = getUserByEmail(userEmail);
        Loan loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new ResourceNotFoundException("Loan not found"));

        if (!loan.getUser().getId().equals(user.getId())) {
            throw new UnauthorizedActionException("You are not authorized to view this loan");
        }

        return toResponse(loan);
    }

    public List<LoanResponse> getAllLoans() {
        return loanRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public LoanResponse decideLoan(Long loanId, LoanDecisionRequest request) {
        Loan loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new ResourceNotFoundException("Loan not found"));

        if (request.getStatus() != LoanStatus.APPROVED && request.getStatus() != LoanStatus.REJECTED) {
            throw new InvalidLoanStateException("Status must be APPROVED or REJECTED");
        }

        if (loan.getStatus() != LoanStatus.PENDING) {
            throw new InvalidLoanStateException("Only PENDING loans can be approved or rejected");
        }

        loan.setStatus(request.getStatus());
        loan.setRemarks(request.getRemarks());

        Loan updated = loanRepository.save(loan);
        return toResponse(updated);
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private LoanResponse toResponse(Loan loan) {
        return LoanResponse.builder()
                .id(loan.getId())
                .amount(loan.getAmount())
                .purpose(loan.getPurpose())
                .status(loan.getStatus())
                .remarks(loan.getRemarks())
                .appliedAt(loan.getAppliedAt())
                .updatedAt(loan.getUpdatedAt())
                .applicantName(loan.getUser().getFullName())
                .applicantEmail(loan.getUser().getEmail())
                .build();
    }
}
