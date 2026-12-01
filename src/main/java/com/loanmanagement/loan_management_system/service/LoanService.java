package com.loanmanagement.loan_management_system.service;


import com.loanmanagement.loan_management_system.dto.LoanApplyRequest;
import com.loanmanagement.loan_management_system.dto.LoanDecisionRequest;
import com.loanmanagement.loan_management_system.dto.LoanResponse;
import com.loanmanagement.loan_management_system.dto.LoanStatsResponse;
import com.loanmanagement.loan_management_system.dto.PageResponse;
import com.loanmanagement.loan_management_system.entity.Loan;
import com.loanmanagement.loan_management_system.entity.LoanStatus;
import com.loanmanagement.loan_management_system.entity.User;
import com.loanmanagement.loan_management_system.exception.InvalidLoanStateException;
import com.loanmanagement.loan_management_system.exception.ResourceNotFoundException;
import com.loanmanagement.loan_management_system.exception.UnauthorizedActionException;
import com.loanmanagement.loan_management_system.repository.LoanRepository;
import com.loanmanagement.loan_management_system.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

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

    public PageResponse<LoanResponse> getMyLoans(String userEmail, int page, int size) {
        User user = getUserByEmail(userEmail);
        return toPageResponse(loanRepository.findByUserId(user.getId(), PageRequest.of(page, size)));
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

    public PageResponse<LoanResponse> getAllLoans(LoanStatus status, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<Loan> loans = status == null
                ? loanRepository.findAll(pageable)
                : loanRepository.findByStatus(status, pageable);
        return toPageResponse(loans);
    }

    public LoanStatsResponse getLoanStats() {
        return LoanStatsResponse.builder()
                .total(loanRepository.count())
                .pending(loanRepository.countByStatus(LoanStatus.PENDING))
                .approved(loanRepository.countByStatus(LoanStatus.APPROVED))
                .rejected(loanRepository.countByStatus(LoanStatus.REJECTED))
                .totalApprovedAmount(loanRepository.sumAmountByStatus(LoanStatus.APPROVED))
                .build();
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

    private PageResponse<LoanResponse> toPageResponse(Page<Loan> loans) {
        return PageResponse.<LoanResponse>builder()
                .content(loans.getContent().stream().map(this::toResponse).toList())
                .page(loans.getNumber())
                .size(loans.getSize())
                .totalElements(loans.getTotalElements())
                .totalPages(loans.getTotalPages())
                .build();
    }
}
