export function MembershipSkeleton() {
  return (
    <div className="animate-pulse">

      <div className="
        grid
        grid-cols-1
        md:grid-cols-3
        gap-6
      ">

        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="
              rounded-2xl
              border
              border-border
              bg-card
              p-6
            "
          >

            {/* Plan Name */}
            <div className="h-7 w-36 rounded bg-muted" />


            {/* Duration */}
            <div className="mt-3 h-4 w-28 rounded bg-muted" />


            {/* Price */}
            <div className="mt-6 h-10 w-40 rounded bg-muted" />


            {/* Success Fee */}
            <div className="mt-3 h-4 w-48 rounded bg-muted" />


            {/* Package Includes */}
            <div className="mt-6 h-5 w-40 rounded bg-muted" />


            {/* Features */}
            <div className="mt-4 space-y-3">

              {Array.from({ length: 5 }).map((_, i) => (
                <div 
                  key={i}
                  className="flex items-center gap-3"
                >

                  <div className="
                    h-4
                    w-4
                    rounded-full
                    bg-muted
                  "/>


                  <div className="
                    h-3
                    flex-1
                    rounded
                    bg-muted
                  "/>

                </div>
              ))}

            </div>


            {/* Button */}
            <div className="
              mt-7
              h-11
              w-full
              rounded-full
              bg-muted
            "/>

          </div>
        ))}

      </div>


      {/* Offer Skeleton */}
      <div className="
        mt-16
        rounded-3xl
        border
        border-border
        bg-card
        p-10
        text-center
      ">

        <div className="
          mx-auto
          h-8
          w-8
          rounded-full
          bg-muted
        "/>

        <div className="
          mx-auto
          mt-5
          h-8
          w-80
          rounded
          bg-muted
        "/>

        <div className="
          mx-auto
          mt-4
          h-4
          w-64
          rounded
          bg-muted
        "/>

        <div className="
          mx-auto
          mt-8
          h-11
          w-40
          rounded-full
          bg-muted
        "/>

      </div>

    </div>
  );
}