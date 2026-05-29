<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('performance_cycles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('type')->default('annual'); // annual, half_yearly, quarterly
            $table->date('start_date');
            $table->date('end_date');
            $table->string('status')->default('draft'); // draft, active, closed
            $table->timestamps();
            $table->index(['company_id', 'status']);
        });

        Schema::create('performance_reviews', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('cycle_id')->constrained('performance_cycles')->cascadeOnDelete();
            $table->foreignId('employee_id')->constrained()->cascadeOnDelete();
            $table->unsignedBigInteger('reviewer_id')->nullable(); // user_id of reviewer
            $table->decimal('self_rating', 3, 1)->nullable();
            $table->decimal('manager_rating', 3, 1)->nullable();
            $table->decimal('final_rating', 3, 1)->nullable();
            $table->text('self_comments')->nullable();
            $table->text('manager_comments')->nullable();
            $table->string('status')->default('pending'); // pending, self_submitted, manager_reviewed, completed
            $table->timestamp('self_submitted_at')->nullable();
            $table->timestamp('manager_reviewed_at')->nullable();
            $table->timestamps();
            $table->index(['company_id', 'cycle_id', 'employee_id']);
        });

        Schema::create('performance_goals', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('employee_id')->constrained()->cascadeOnDelete();
            $table->foreignId('cycle_id')->nullable()->constrained('performance_cycles')->nullOnDelete();
            $table->string('title');
            $table->text('description')->nullable();
            $table->unsignedTinyInteger('weight')->default(0); // % weight
            $table->string('target')->nullable();
            $table->string('achieved')->nullable();
            $table->string('status')->default('in_progress'); // in_progress, completed, missed
            $table->date('due_date')->nullable();
            $table->timestamps();
            $table->index(['company_id', 'employee_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('performance_goals');
        Schema::dropIfExists('performance_reviews');
        Schema::dropIfExists('performance_cycles');
    }
};
