<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('job_postings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('department_id')->nullable()->constrained()->nullOnDelete();
            $table->string('title');
            $table->string('location')->nullable();
            $table->string('employment_type')->default('full_time'); // full_time, part_time, contract, intern
            $table->text('description')->nullable();
            $table->text('requirements')->nullable();
            $table->unsignedInteger('positions')->default(1);
            $table->decimal('salary_min', 15, 2)->nullable();
            $table->decimal('salary_max', 15, 2)->nullable();
            $table->string('status')->default('draft'); // draft, open, closed, filled
            $table->date('posted_at')->nullable();
            $table->date('deadline')->nullable();
            $table->unsignedBigInteger('created_by')->nullable();
            $table->timestamps();
            $table->index(['company_id', 'status']);
        });

        Schema::create('job_applications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('job_posting_id')->constrained()->cascadeOnDelete();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->string('applicant_name');
            $table->string('applicant_email');
            $table->string('applicant_phone')->nullable();
            $table->string('resume_path')->nullable();
            $table->text('cover_letter')->nullable();
            $table->string('source')->nullable(); // linkedin, referral, website, etc.
            $table->string('status')->default('applied'); // applied, screening, interview, offer, hired, rejected
            $table->text('notes')->nullable();
            $table->decimal('offered_salary', 15, 2)->nullable();
            $table->date('interview_date')->nullable();
            $table->unsignedBigInteger('assigned_to')->nullable();
            $table->timestamp('applied_at')->nullable();
            $table->timestamps();
            $table->index(['company_id', 'status']);
            $table->index(['job_posting_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('job_applications');
        Schema::dropIfExists('job_postings');
    }
};
