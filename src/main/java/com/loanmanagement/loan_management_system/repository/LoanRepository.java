package com.loanmanagement.loan_management_system.repository;




import com.loanmanagement.loan_management_system.entity.Loan;
import com.loanmanagement.loan_management_system.entity.LoanStatus;
import com.loanmanagement.loan_management_system.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface LoanRepository extends JpaRepository<Loan, Long> {

    List<Loan> findByUser(User user);

    List<Loan> findByUserId(Long userId);

    List<Loan> findByStatus(LoanStatus status);

    Page<Loan> findByUserId(Long userId, Pageable pageable);

    Page<Loan> findByStatus(LoanStatus status, Pageable pageable);

    long countByStatus(LoanStatus status);

    @Query("select coalesce(sum(loan.amount), 0) from Loan loan where loan.status = :status")
    BigDecimal sumAmountByStatus(@Param("status") LoanStatus status);
}
